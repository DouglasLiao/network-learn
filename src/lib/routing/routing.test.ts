import { describe, expect, it } from "vitest";

import { DESTINATION, INITIAL_LINKS, ROUTERS, SOURCE } from "@/components/routing/network";

import { dijkstra, nextHopsTo, routeBetween, type Link } from "./dijkstra";
import { TrafficSimulation } from "./traffic";

const parse = (text: string): Link[] =>
  text.split(" ").map((item) => ({ id: item, a: item[0], b: item[1], cost: Number(item.slice(2)), up: true }));

// Textbook network (Kurose and Ross, section 4.5.1), with known results from u.
const NODES = ["u", "v", "w", "x", "y", "z"];
const LINKS = parse("uv2 uw5 ux1 vw3 vx2 wx3 wy1 wz5 xy1 yz2");

const without = (links: readonly Link[], ...ids: string[]) =>
  links.map((link) => (ids.includes(link.id) ? { ...link, up: false } : link));

/** Independent reference: relax every link until nothing changes. */
function bellmanFord(nodes: readonly string[], links: readonly Link[], source: string) {
  const distance = Object.fromEntries(nodes.map((id) => [id, id === source ? 0 : Infinity]));
  nodes.forEach(() =>
    links.forEach(({ a, b, cost, up }) => {
      if (!up) return;
      distance[b] = Math.min(distance[b], distance[a] + cost);
      distance[a] = Math.min(distance[a], distance[b] + cost);
    }),
  );
  return distance;
}

describe("dijkstra", () => {
  it("matches the textbook result", () => {
    const steps = dijkstra(NODES, LINKS, "u");
    expect(steps).toHaveLength(6);
    expect(steps[0].distance).toEqual({ u: 0, v: 2, w: 5, x: 1, y: Infinity, z: Infinity });
    expect(steps.at(-1)?.distance).toEqual({ u: 0, v: 2, w: 3, x: 1, y: 2, z: 4 });
  });

  it("agrees with Bellman-Ford and never loops, whatever links are down", () => {
    for (let mask = 0; mask < 2 ** INITIAL_LINKS.length; mask++) {
      const links = INITIAL_LINKS.map((link, i) => ({ ...link, up: !(mask & (1 << i)) }));
      const expected = bellmanFord(ROUTERS, links, SOURCE);
      expect(dijkstra(ROUTERS, links, SOURCE).at(-1)?.distance).toEqual(expected);

      const route = routeBetween(nextHopsTo(ROUTERS, links, DESTINATION), SOURCE, DESTINATION);
      const cost = route.slice(1).reduce((sum, to, i) => {
        const used = links.find(({ a, b, up }) => up && [a, b].includes(to) && [a, b].includes(route[i]));
        return sum + (used?.cost ?? NaN);
      }, 0);
      expect(route.length ? cost : Infinity).toBe(expected[DESTINATION]);
    }
  });
});

it("starts the lesson with a single best route", () => {
  const route = routeBetween(nextHopsTo(ROUTERS, INITIAL_LINKS, DESTINATION), SOURCE, DESTINATION);
  expect(route).toEqual(["A", "B", "D", "E", "G"]);
});

describe("traffic", () => {
  const start = (links: readonly Link[]) => {
    const lookup = (state: readonly Link[]) => {
      const hops = nextHopsTo(NODES, state, "z");
      return (at: string) => hops[at];
    };
    const traffic = new TrafficSimulation({ source: "u", destination: "z", nextHop: lookup(links), travelTime: () => 1 });
    return { traffic, use: (state: readonly Link[]) => traffic.updateTables(lookup(state)) };
  };

  it("delivers along the shortest path", () => {
    const { traffic } = start(LINKS);
    for (let i = 0; i < 40; i++) traffic.advance(0.1);
    expect(traffic.delivered).toBe(1);
    expect(traffic.lastTrail).toEqual(["u", "x", "y", "z"]);
  });

  it("reroutes a packet already in transit", () => {
    const { traffic, use } = start(LINKS);
    traffic.advance(0.5);
    use(without(LINKS, "xy1"));
    for (let i = 0; i < 40; i++) traffic.advance(0.1);
    expect(traffic.lastTrail).toEqual(["u", "x", "w", "y", "z"]);
    expect(traffic.lost).toBe(0);
  });

  it("loses what is crossing a link that goes down", () => {
    const { traffic } = start(LINKS);
    traffic.advance(0.5);
    traffic.cut("x", "u");
    expect(traffic.lost).toBe(1);
    traffic.advance(1);
    expect(traffic.packets.every(({ lostFor }) => lostFor === null)).toBe(true);
  });
});
