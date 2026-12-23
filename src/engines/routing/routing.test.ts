import { describe, expect, it } from "vitest"

import {
  HOST,
  INITIAL_DESTINATION as DESTINATION,
  INITIAL_LINKS,
  INITIAL_SOURCE as SOURCE,
  INITIAL_TTL,
  MAX_COST,
  ROUTERS,
  SERVER,
  UNREACHABLE_DISTANCE,
} from "@/constants/routing"

import { dijkstra, followTables, nextHopsTo, type Link } from "./dijkstra"
import { emptyVector, exchangeVectors, sameVector, type Vector } from "./distance-vector"
import { RoutedNetwork, type Algorithm } from "./network"
import { TrafficSimulation } from "./traffic"

const parse = (text: string): Link[] =>
  text.split(" ").map((item) => ({ id: item, a: item[0], b: item[1], cost: Number(item.slice(2)), up: true }))

// Textbook network (Kurose and Ross, section 4.5.1), with known results from u.
const NODES = ["u", "v", "w", "x", "y", "z"]
const LINKS = parse("uv2 uw5 ux1 vw3 vx2 wx3 wy1 wz5 xy1 yz2")

const without = (links: readonly Link[], ...ids: string[]) =>
  links.map((link) => (ids.includes(link.id) ? { ...link, up: false } : link))

/** Independent reference: relax every link until nothing changes. */
function bellmanFord(nodes: readonly string[], links: readonly Link[], source: string) {
  const distance = Object.fromEntries(nodes.map((id) => [id, id === source ? 0 : Infinity]))
  nodes.forEach(() =>
    links.forEach(({ a, b, cost, up }) => {
      if (!up) return
      distance[b] = Math.min(distance[b], distance[a] + cost)
      distance[a] = Math.min(distance[a], distance[b] + cost)
    }),
  )
  return distance
}

describe("dijkstra", () => {
  it("matches the textbook result", () => {
    const steps = dijkstra(NODES, LINKS, "u")
    expect(steps).toHaveLength(6)
    expect(steps[0].distance).toEqual({ u: 0, v: 2, w: 5, x: 1, y: Infinity, z: Infinity })
    expect(steps.at(-1)?.distance).toEqual({ u: 0, v: 2, w: 3, x: 1, y: 2, z: 4 })
  })

  it("agrees with Bellman-Ford and never loops, whatever links are down", () => {
    for (let mask = 0; mask < 2 ** INITIAL_LINKS.length; mask++) {
      const links = INITIAL_LINKS.map((link, i) => ({ ...link, up: !(mask & (1 << i)) }))
      const expected = bellmanFord(ROUTERS, links, SOURCE)
      expect(dijkstra(ROUTERS, links, SOURCE).at(-1)?.distance).toEqual(expected)

      const { path: route, outcome } = followTables(nextHopsTo(ROUTERS, links, DESTINATION), SOURCE, DESTINATION)
      const cost = route.slice(1).reduce((sum, to, i) => {
        const used = links.find(({ a, b, up }) => up && [a, b].includes(to) && [a, b].includes(route[i]))
        return sum + (used?.cost ?? NaN)
      }, 0)
      expect(outcome).not.toBe("loops")
      expect(outcome === "arrives" ? cost : Infinity).toBe(expected[DESTINATION])
    }
  })
})

it("starts the lesson with a single best route", () => {
  const { path } = followTables(nextHopsTo(ROUTERS, INITIAL_LINKS, DESTINATION), SOURCE, DESTINATION)
  expect(path).toEqual(["A", "B", "D", "E", "G"])
})

describe("distance vector", () => {
  const settle = (links: readonly Link[], start: Vector = emptyVector(ROUTERS, DESTINATION)) => {
    let vector = start
    for (let round = 0; round < 200; round++) {
      const next = exchangeVectors(ROUTERS, links, DESTINATION, vector)
      if (sameVector(ROUTERS, vector, next)) return { vector, round }
      vector = next
    }
    throw new Error("Did not converge")
  }

  it("agrees with Dijkstra whatever links are down, from scratch or after a change", () => {
    const { vector: before } = settle(INITIAL_LINKS)
    for (let mask = 0; mask < 2 ** INITIAL_LINKS.length; mask++) {
      const links = INITIAL_LINKS.map((link, i) => ({ ...link, up: !(mask & (1 << i)) }))
      const expected = bellmanFord(ROUTERS, links, DESTINATION)
      for (const { vector } of [settle(links), settle(links, before)]) {
        const distances = Object.fromEntries(ROUTERS.map((id) => [id, vector[id].distance]))
        expect(distances).toEqual(expected)
      }
    }
  })

  it("converges in three rounds after each router meets its neighbors", () => {
    // The exchange in which the routers find their neighbors comes before the count shown to the reader.
    expect(settle(INITIAL_LINKS).round - 1).toBe(3)
  })

  it("never takes a possible route for an impossible one", () => {
    expect((ROUTERS.length - 1) * MAX_COST).toBeLessThan(UNREACHABLE_DISTANCE)
  })
})

describe("network", () => {
  const open = (algorithm: Algorithm) =>
    new RoutedNetwork({ source: SOURCE, destination: DESTINATION, algorithm, travelTimeFor: () => () => 0.5 })
  const run = (network: RoutedNetwork, seconds: number) => {
    for (let i = 0; i < seconds * 20; i++) network.advance(0.05)
  }
  const isolate = (network: RoutedNetwork) => {
    network.updateLink("E-G", { up: false })
    network.updateLink("F-G", { up: false })
  }

  it("finds the same route with both algorithms", () => {
    const [linkState, vectors] = [open("link-state"), open("distance-vector")]
    run(vectors, 10)
    expect(vectors.converged).toBe(true)
    expect(vectors.snapshot().route).toEqual(linkState.snapshot().route)
    expect(vectors.snapshot().cost).toBe(9)
    expect(vectors.rounds.length - 1).toBe(3)
  })

  it("loops until the time to live runs out when distance vectors lose the destination", () => {
    const network = open("distance-vector")
    run(network, 10)
    isolate(network)
    expect(network.snapshot().route.outcome).toBe("loops")
    run(network, 10)
    expect(network.traffic.expired).toBeGreaterThan(0)
    // Counting to infinity ends, and then nobody has a route.
    run(network, 90)
    expect(network.converged).toBe(true)
    expect(network.snapshot().route).toEqual({ path: [SOURCE], outcome: "stops" })
  })

  it("never loops with link state", () => {
    const network = open("link-state")
    run(network, 5)
    isolate(network)
    run(network, 10)
    expect(network.traffic.expired).toBe(0)
    expect(network.traffic.lost).toBeGreaterThan(0)
  })

  it("lists the routers in order with a traceroute, then resumes the traffic", () => {
    const network = open("link-state")
    network.traffic.startTrace()
    run(network, 15)
    const { trace } = network.traffic
    expect(trace?.done).toBe(true)
    expect(trace?.hops.map(({ router }) => router)).toEqual(["A", "B", "D", "E", "G", SERVER])
    expect(trace?.hops.at(-1)?.result).toBe("arrived")
    expect(network.traffic.delivered).toBeGreaterThan(0)
  })

  it("shows the loop in a traceroute", () => {
    const network = open("distance-vector")
    run(network, 10)
    isolate(network)
    network.traffic.startTrace()
    run(network, 20)
    const routers = network.traffic.trace?.hops.map(({ router }) => router) ?? []
    expect(routers).toHaveLength(INITIAL_TTL)
    expect(new Set(routers).size).toBeLessThan(INITIAL_TTL)
  })

  it("gets no answer from a probe lost with its link, and still finishes", () => {
    const network = open("link-state")
    network.traffic.startTrace()
    run(network, 2)
    for (const { a, b } of network.links) network.traffic.cut(a, b)
    run(network, 15)
    expect(network.traffic.trace?.hops.some(({ result }) => result === "lost")).toBe(true)
    expect(network.traffic.trace?.done).toBe(true)
  })

  it("moves one packet a node at a time", () => {
    const network = open("link-state")
    const at = [0, 1, 2].map(() => {
      network.advancePacket()
      const { from, ttl } = network.traffic.packets[0]
      return [from, ttl]
    })
    expect(at).toEqual([["A", INITIAL_TTL - 1], ["B", INITIAL_TTL - 2], ["D", INITIAL_TTL - 3]])
  })

  it("swaps the ends when both would be the same router", () => {
    const network = open("link-state")
    network.moveEnds({ source: DESTINATION })
    expect([network.source, network.destination]).toEqual([DESTINATION, SOURCE])
    run(network, 5)
    expect(network.traffic.delivered).toBeGreaterThan(0)
    expect(network.traffic.packets.every(({ trail }) => trail[0] === HOST || trail[0] === SERVER)).toBe(true)
  })
})

describe("traffic", () => {
  const start = (links: readonly Link[]) => {
    let hops = nextHopsTo(NODES, links, "z")
    const traffic = new TrafficSimulation({
      source: "u",
      destination: "z",
      nextHop: (at) => hops[at],
      isUp: () => true,
      travelTime: () => 1,
    })
    return {
      traffic,
      use: (state: readonly Link[]) => {
        hops = nextHopsTo(NODES, state, "z")
      },
    }
  }

  /** Where the first packet went, one node at a time, until it arrived. */
  const follow = (traffic: TrafficSimulation) => {
    const visited: string[] = []
    while (traffic.delivered === 0) {
      const from = traffic.packets[0]?.from
      if (from && from !== visited.at(-1)) visited.push(from)
      traffic.advance(0.1)
    }
    return visited
  }

  it("delivers along the shortest path", () => {
    const { traffic } = start(LINKS)
    const visited = follow(traffic)
    expect(traffic.delivered).toBe(1)
    expect(visited).toEqual(["u", "x", "y"])
  })

  it("reroutes a packet already in transit", () => {
    const { traffic, use } = start(LINKS)
    traffic.advance(0.5)
    use(without(LINKS, "xy1"))
    expect(follow(traffic)).toEqual(["u", "x", "w", "y"])
    expect(traffic.lost).toBe(0)
  })

  it("loses what is crossing a link that goes down", () => {
    const { traffic } = start(LINKS)
    traffic.advance(0.5)
    traffic.cut("x", "u")
    expect(traffic.lost).toBe(1)
    traffic.advance(1)
    expect(traffic.packets.every(({ lostFor }) => lostFor === null)).toBe(true)
  })
})
