import { useMemo, useState } from "react";

import { useAnimationLoop } from "@/components/lesson/useAnimationLoop";
import { dijkstra, nextHopsTo, routeBetween, type Link, type NextHops } from "@/lib/routing/dijkstra";
import { TrafficSimulation } from "@/lib/routing/traffic";

import { DESTINATION, HOST, INITIAL_LINKS, POSITIONS, ROUTERS, SERVER, SOURCE, type RouterId } from "./network";

/** World units per second. */
const PACKET_SPEED = 8;

const position = (id: string) => POSITIONS[id as keyof typeof POSITIONS];

const travelTime = (from: string, to: string) => {
  const [x1, , z1] = position(from);
  const [x2, , z2] = position(to);
  return Math.hypot(x2 - x1, z2 - z1) / PACKET_SPEED;
};

/** Table lookup for the whole path, including the cables that attach both end hosts. */
const lookupIn = (nextHops: NextHops<RouterId>) => (at: string) => {
  if (at === HOST) return SOURCE;
  if (at === DESTINATION) return SERVER;
  return nextHops[at as RouterId];
};

const createTraffic = (nextHops: NextHops<RouterId>) =>
  new TrafficSimulation({ source: HOST, destination: SERVER, nextHop: lookupIn(nextHops), travelTime });

export function useRouting(playing: boolean) {
  const [links, setLinks] = useState(INITIAL_LINKS);
  const { steps, nextHops, route } = useMemo(() => {
    const nextHops = nextHopsTo(ROUTERS, links, DESTINATION);
    return { steps: dijkstra(ROUTERS, links, SOURCE), nextHops, route: routeBetween(nextHops, SOURCE, DESTINATION) };
  }, [links]);

  const [traffic, setTraffic] = useState(() => createTraffic(nextHops));
  const [counts, setCounts] = useState({ delivered: 0, lost: 0, lastTrail: traffic.lastTrail });

  useAnimationLoop(
    playing,
    (elapsed) => traffic.advance(elapsed),
    () => {
      const { delivered, lost, lastTrail } = traffic;
      setCounts((current) =>
        current.delivered === delivered && current.lost === lost ? current : { delivered, lost, lastTrail },
      );
    },
  );

  const updateLink = (id: string, change: Partial<Pick<Link, "cost" | "up">>) => {
    const next = links.map((link) => (link.id === id ? { ...link, ...change } : link));
    traffic.updateTables(lookupIn(nextHopsTo(ROUTERS, next, DESTINATION)));
    const link = next.find((candidate) => candidate.id === id);
    if (link && !link.up) traffic.cut(link.a, link.b);
    setLinks(next);
  };

  const reset = () => {
    const fresh = createTraffic(nextHopsTo(ROUTERS, INITIAL_LINKS, DESTINATION));
    setLinks(INITIAL_LINKS);
    setTraffic(fresh);
    setCounts({ delivered: 0, lost: 0, lastTrail: [] });
  };

  return { links, steps, nextHops, route, traffic, counts, updateLink, reset };
}
