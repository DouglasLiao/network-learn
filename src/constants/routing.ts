import type { LegendItem } from "@/constants/colors"
import type { Link } from "@/engines/routing/dijkstra"

export const ROUTERS = ["A", "B", "C", "D", "E", "F", "G"] as const
export type RouterId = (typeof ROUTERS)[number]

export const INITIAL_SOURCE: RouterId = "A"
export const INITIAL_DESTINATION: RouterId = "G"

/** End hosts, attached to the source and destination routers. */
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
export const MAX_COST = 10

/**
 * Distance that means "no route" in the distance vectors, as 16 does in RIP. Above the most expensive
 * route possible, which crosses six links of the highest cost.
 */
export const UNREACHABLE_DISTANCE = 64
/** Seconds between two exchanges of distance vectors. */
export const ROUND_INTERVAL = 1

/** Routers that a packet may visit before being dropped. Real systems start from 64 or 128. */
export const INITIAL_TTL = 8

/** Seconds between packets. */
export const SEND_INTERVAL = 1.1
/** Seconds between the probes of a traceroute. */
export const PROBE_INTERVAL = 0.9
/** Seconds that a dropped packet takes to fall out of sight. */
export const LOST_VISIBLE_FOR = 0.6
/** World units per second. */
export const PACKET_SPEED = 8

export const ROUTING_LEGEND: readonly LegendItem[] = [
  { color: "packet", label: "Pacote e rota atual" },
  { color: "layer-network", label: "Aviso ICMP" },
  { color: "danger", label: "Fora do ar ou perdido" },
]
