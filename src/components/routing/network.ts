import type { Vec3 } from "@/components/scene/topology";
import type { Link } from "@/lib/routing/dijkstra";

export const ROUTERS = ["A", "B", "C", "D", "E", "F", "G"] as const;
export type RouterId = (typeof ROUTERS)[number];

export const SOURCE: RouterId = "A";
export const DESTINATION: RouterId = "G";

/** End hosts, attached to the first and last routers. */
export const HOST = "host";
export const SERVER = "server";

/**
 * Ground position that shows up at (right, down) from the center in the isometric view. The
 * graph is laid out for the screen, so that links and their costs do not overlap.
 */
const onScreen = (right: number, down: number): Vec3 => [
  Math.SQRT1_2 * right + Math.SQRT2 * down,
  0,
  Math.SQRT2 * down - Math.SQRT1_2 * right,
];

export const POSITIONS: Readonly<Record<RouterId | typeof HOST | typeof SERVER, Vec3>> = {
  host: onScreen(-8, 4.4),
  A: onScreen(-7, 0),
  B: onScreen(-3.5, -3.4),
  C: onScreen(-3.5, 3.4),
  D: onScreen(0, 0),
  E: onScreen(3.5, -3.4),
  F: onScreen(3.5, 3.4),
  G: onScreen(7, 0),
  server: onScreen(8, 4.4),
};

const link = (a: RouterId, b: RouterId, cost: number): Link<RouterId> => ({ id: `${a}-${b}`, a, b, cost, up: true });

export const INITIAL_LINKS: readonly Link<RouterId>[] = [
  link("A", "B", 2),
  link("A", "C", 5),
  link("B", "D", 2),
  link("B", "E", 7),
  link("C", "D", 1),
  link("C", "F", 6),
  link("D", "E", 3),
  link("D", "F", 2),
  link("E", "G", 2),
  link("F", "G", 4),
];
