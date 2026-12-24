import type { Conditions } from "@/engines/arrival/page-load"

/** The two experiments of the lesson. */
export const ARRIVAL_MODES = ["inspection", "timeline"] as const
export type ArrivalMode = (typeof ARRIVAL_MODES)[number]

/** From the click to the page. */
export const STEP_IDS = ["dhcp", "arp", "dns", "tcp", "tls", "http"] as const
export type StepId = (typeof STEP_IDS)[number]
/** Order in which the pieces are offered to the reader. */
export const SHUFFLED_STEPS: readonly StepId[] = ["tls", "dns", "http", "arp", "tcp", "dhcp"]

/** Name of each step, and what is inside the frame meanwhile. The same in every language. */
export const STEPS: Record<StepId, { name: string, stack: string }> = {
  dhcp: { name: "DHCP", stack: "DHCP, UDP, IP, Ethernet" },
  arp: { name: "ARP", stack: "ARP, Ethernet" },
  dns: { name: "DNS", stack: "DNS, UDP, IP, Ethernet" },
  tcp: { name: "TCP", stack: "TCP, IP, Ethernet" },
  tls: { name: "TLS", stack: "TLS, TCP, IP, Ethernet" },
  http: { name: "HTTP", stack: "HTTP, TLS, TCP, IP, Ethernet" },
}

/** Milliseconds: a round trip at home, a name looked up from the root, and the server preparing the page. */
export const LOCAL_ROUND_TRIP = 4
export const LOOKUP_TIME = 160
export const SERVER_TIME = 30

export const FIRST_VISIT: Conditions = { roundTrip: 100, joined: false, resolved: false, connected: false }
export const ROUND_TRIP_RANGE = { min: 10, max: 200, step: 10 }
