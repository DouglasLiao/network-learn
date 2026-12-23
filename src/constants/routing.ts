import type { LegendItem } from "@/constants/colors"
import type { Link } from "@/engines/routing/dijkstra"

export const ROUTERS = ["A", "B", "C", "D", "E", "F", "G"] as const
export type RouterId = (typeof ROUTERS)[number]

export const SOURCE: RouterId = "A"
export const DESTINATION: RouterId = "G"

/** End hosts, attached to the first and last routers. */
export const HOST = "host"
export const SERVER = "server"

const link = (a: RouterId, b: RouterId, cost: number): Link<RouterId> => ({ id: `${a}-${b}`, a, b, cost, up: true })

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
]
/** Link chosen when the lesson opens. */
export const INITIAL_SELECTION = "D-E"
export const MAX_COST = 15

/** Seconds between packets. */
export const SEND_INTERVAL = 1.1
/** Seconds that a dropped packet takes to fall out of sight. */
export const LOST_VISIBLE_FOR = 0.6
/** Same purpose as the IP time to live: no packet wanders forever. */
export const MAX_HOPS = 16
/** World units per second. */
export const PACKET_SPEED = 8

export const ROUTING_LEGEND: readonly LegendItem[] = [
  { color: "packet", label: "Rota atual" },
  { color: "scene-cable", label: "Enlace" },
  { color: "danger", label: "Fora do ar" },
]
