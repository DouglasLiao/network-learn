import type { ColorToken } from "@/constants/colors"

/** Entry of a legend. The simulator writes its text. */
type LegendEntry = { color: ColorToken, id: string }

/** The two experiments of the network lesson. */
export const PING_MODES = ["ping", "trace"] as const
export type PingMode = (typeof PING_MODES)[number]

/** Everyone on the way, in order. */
export const PLACE_IDS = ["client", "home", "provider", "transit", "border", "server"] as const
export type PlaceId = (typeof PLACE_IDS)[number]

/** Addresses reserved for examples (RFC 5737), except inside the house. */
export const PLACE_ADDRESSES: Record<PlaceId, string> = {
  client: "192.168.0.10",
  home: "192.168.0.1",
  provider: "198.51.100.1",
  transit: "198.51.100.9",
  border: "203.0.113.1",
  server: "192.0.2.10",
}
/** Router that forwards everything but never tells when it drops a packet. */
export const SILENT_ROUTER: PlaceId = "transit"

export const TARGET_ADDRESSES = { shop: "192.0.2.10", quiet: "192.0.2.20", nobody: "192.0.2.99" } as const
export type TargetId = keyof typeof TARGET_ADDRESSES
export const TARGET_IDS = Object.keys(TARGET_ADDRESSES) as TargetId[]

/** Milliseconds to cross each link one way, from the client on. */
export const LINK_DELAYS = [1, 6, 14, 8, 1]
/** Most milliseconds added by queues to a round trip. */
export const MAX_JITTER = 6
/** Link that loses packets, by its position. */
export const LOSSY_LINK = 1
/** Percentage of packets lost there. */
export const LOSS_RANGE = { min: 0, max: 50, step: 10 }

/** Time to live chosen by the reader. The servers answer with the usual one. */
export const TTL_RANGE = { min: 1, max: 8 }
export const REPLY_TTL = 64
/** Traceroute gives up after this many hops. */
export const MAX_HOPS = 7

/** Seconds that a message takes to cross a link on the screen. */
export const HOP_TIME_ON_SCREEN = { min: 0.4, max: 0.4 }
/** Attempts kept on the screen. */
export const ATTEMPTS_SHOWN = 6

export type MessageKind = "echo" | "reply" | "exceeded" | "unreachable" | "syn" | "syn-ack"
export const MESSAGES: Record<MessageKind, { protocol: "icmp" | "tcp", color: ColorToken }> = {
  echo: { protocol: "icmp", color: "packet" },
  reply: { protocol: "icmp", color: "layer-network" },
  exceeded: { protocol: "icmp", color: "danger" },
  unreachable: { protocol: "icmp", color: "danger" },
  syn: { protocol: "tcp", color: "layer-transport" },
  "syn-ack": { protocol: "tcp", color: "layer-transport" },
}
export const PING_LEGEND = [
  { color: "packet", id: "request" },
  { color: "layer-network", id: "reply" },
  { color: "danger", id: "error" },
] as const satisfies readonly LegendEntry[]

/** Fields that the reader decides on when answering an echo request. */
export const ECHO_FIELDS = ["addresses", "type", "checksum", "identifier", "sequence", "data"] as const
export type EchoFieldId = (typeof ECHO_FIELDS)[number]

/** The request on the table: what the program that sent it wrote. */
export const ECHO_REQUEST = { identifier: 0x1c2a, sequence: 3, data: "abcdefghijklmnop" }
/** What the reader may write instead. */
export const ECHO_CHANGES = { identifier: 0x5d07, sequence: 4, data: "ABCDEFGHIJKLMNOP" }
/** Start of the generator that decides which packets are lost. */
export const SEED = 11

/* ---- Messages on their way over a stage ---- */

/** What travels over the stages of ARP and of the filter. */
export type FlightTone = "arp" | "request" | "reply" | "warning" | "page"
export const FLIGHT_COLORS: Record<FlightTone, ColorToken> = {
  arp: "layer-link",
  request: "packet",
  reply: "layer-network",
  warning: "danger",
  page: "layer-transport",
}
/** Seconds that each step stays on the screen. */
export const STEP_TIME_ON_SCREEN = { min: 1.7, max: 1.7 }

/* ---- Finding the neighbor: ARP ---- */

export const LAN_PLACES = ["you", "switch", "phone", "tv", "router", "shop", "blog"] as const
export type LanPlace = (typeof LAN_PLACES)[number]
/** Who has an address in the house. The MACs are reserved for examples (RFC 9542). */
export const LAN_HOSTS = {
  you: { address: "192.168.0.10", mac: "00:00:5e:00:53:10" },
  phone: { address: "192.168.0.20", mac: "00:00:5e:00:53:20" },
  tv: { address: "192.168.0.30", mac: "00:00:5e:00:53:30" },
  router: { address: "192.168.0.1", mac: "00:00:5e:00:53:01" },
} as const
export type LanHost = keyof typeof LAN_HOSTS
/** Bits of an address that name the network of the house. */
export const LAN_PREFIX = 24
export const BROADCAST_MAC = "ff:ff:ff:ff:ff:ff"

/** Address of each target. */
export const NEIGHBOR_TARGETS = {
  phone: LAN_HOSTS.phone.address,
  tv: LAN_HOSTS.tv.address,
  nobody: "192.168.0.99",
  shop: "192.0.2.10",
  blog: "198.51.100.80",
} as const
export type NeighborTarget = keyof typeof NEIGHBOR_TARGETS
export const NEIGHBOR_TARGET_IDS = Object.keys(NEIGHBOR_TARGETS) as NeighborTarget[]

/** Seconds that an answer is kept. */
export const ARP_LIFETIME = 60
/** Questions before giving up, one per second (RFC 1122). */
export const ARP_ATTEMPTS = 3
/** One-way trips, in milliseconds: inside the house, and from its router to the sites. */
export const NEIGHBOR_DELAYS = { lan: 0.3, outside: 20 }
/** Rows of the table: one for each neighbor that may answer. */
export const NEIGHBOR_ROWS = 3
export const NEIGHBOR_LOG_ROWS = 4

export const NEIGHBOR_LEGEND = [
  { color: "layer-link", id: "arp" },
  { color: "packet", id: "request" },
  { color: "layer-network", id: "reply" },
] as const satisfies readonly LegendEntry[]

/* ---- What the time is made of. Distances in kilometers, times in milliseconds ---- */

export const TRIP_MEDIA = ["fiber", "low", "high"] as const
export type TripMedium = (typeof TRIP_MEDIA)[number]

/** Kilometers per second: in glass, about two thirds of the speed in a vacuum. */
export const SIGNAL_SPEED = { glass: 200_000, vacuum: 299_792 }
export const EARTH_RADIUS = 6371
/** Height of the satellites. The high one is geostationary. */
export const ORBITS = { low: 550, high: 35_786 }

export const TRIP_DISTANCES = [0.01, 100, 1000, 10_000] as const
/** Bits per second, and how every language writes it. */
export const TRIP_RATES = [
  { rate: 56_000, label: "56 kb/s" },
  { rate: 1_000_000, label: "1 Mb/s" },
  { rate: 10_000_000, label: "10 Mb/s" },
  { rate: 100_000_000, label: "100 Mb/s" },
  { rate: 1_000_000_000, label: "1 Gb/s" },
] as const
/** Bytes of the IP packet: what ping sends by default on Linux, and the most that Ethernet takes. */
export const TRIP_SIZES = [84, 1500] as const
export const TRIP_START = { medium: "fiber", distance: 1000, rate: 10_000_000, size: 84 } as const

/** Goals of the missions: rate raised this many times, for a gain under this share, and a far place reached in time. */
export const TRIP_GOALS = { timesFaster: 10, smallGain: 0.05, farAway: 10_000, roundTrip: 90 }
/** A ping lasts longer on the screen the longer it is, but far less than in proportion. Seconds. */
export const TRIP_SCREEN = { base: 2.6, perTenfold: 0.6 }
export const TRIPS_SHOWN = 4

/** The two parts of a way, as colored in the bar. */
export const TRIP_PARTS = [
  { id: "transmission", color: "chart-orange" },
  { id: "propagation", color: "chart-teal" },
] as const satisfies readonly LegendEntry[]
export const TRIP_LEGEND = [
  { color: "packet", id: "request" },
  { color: "layer-network", id: "reply" },
] as const satisfies readonly LegendEntry[]

/* ---- Filtering ICMP at the door ---- */

export const FILTER_PLACES = ["outside", "transit", "provider", "firewall", "server", "staff"] as const
export type FilterPlace = (typeof FILTER_PLACES)[number]

export type RuleAction = "allow" | "limit" | "block"

/** ICMP messages that arrive from outside, each with its own rule. */
export const FILTER_RULES = [
  { id: "request", actions: ["allow", "limit", "block"] },
  { id: "reply", actions: ["allow", "block"] },
  { id: "tooBig", actions: ["allow", "block"] },
  { id: "expired", actions: ["allow", "block"] },
] as const satisfies readonly { id: string, actions: readonly RuleAction[] }[]
export type FilterMessage = (typeof FILTER_RULES)[number]["id"]
export const OPEN_POLICY: Record<FilterMessage, RuleAction> = {
  request: "allow",
  reply: "allow",
  tooBig: "allow",
  expired: "allow",
}

/** What a limited message may do: so many at once, and then so many per second. */
export const ICMP_LIMIT = { burst: 5, perSecond: 10 }

export const FILTER_TESTS = ["sweep", "flood", "page", "route"] as const
export type FilterTestId = (typeof FILTER_TESTS)[number]

/** Someone asks every address of a range. Only some have a computer. */
export const SWEEP = { addresses: 12, inUse: [2, 4, 7, 9, 11], perSecond: 200 }
/** One second of echo requests, drawn as a few cubes. */
export const FLOOD = { requests: 1000, seconds: 1, cubes: 20 }
/** Bytes of the packets of the page, the most that the narrow link takes, and how often the server insists. */
export const HEAVY_PAGE = { packet: 1500, narrowLink: 1400, attempts: 3 }

export const FILTER_LEGEND = [
  { color: "packet", id: "request" },
  { color: "layer-network", id: "reply" },
  { color: "danger", id: "warning" },
  { color: "layer-transport", id: "page" },
] as const satisfies readonly LegendEntry[]
