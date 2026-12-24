import type { ColorToken, LegendItem } from "@/constants/colors"

/** The two experiments of the network lesson. */
export const PING_MODES = [
  { id: "ping", label: "Ping" },
  { id: "trace", label: "Traceroute" },
] as const
export type PingMode = (typeof PING_MODES)[number]["id"]

/** Everyone on the way, in order. */
export const PLACE_IDS = ["client", "home", "provider", "transit", "border", "server"] as const
export type PlaceId = (typeof PLACE_IDS)[number]

/** Addresses reserved for examples (RFC 5737), except inside the house. */
export const PLACES: Record<PlaceId, { name: string, address: string }> = {
  client: { name: "Você", address: "192.168.0.10" },
  home: { name: "Casa", address: "192.168.0.1" },
  provider: { name: "Provedor", address: "198.51.100.1" },
  transit: { name: "Trânsito", address: "198.51.100.9" },
  border: { name: "Borda", address: "203.0.113.1" },
  server: { name: "Servidor", address: "192.0.2.10" },
}
/** Router that forwards everything but never tells when it drops a packet. */
export const SILENT_ROUTER: PlaceId = "transit"

export const TARGETS = {
  shop: { name: "loja.example", address: "192.0.2.10" },
  quiet: { name: "banco.example", address: "192.0.2.20" },
  nobody: { name: "Endereço sem dono", address: "192.0.2.99" },
} as const
export type TargetId = keyof typeof TARGETS
export const TARGET_IDS = Object.keys(TARGETS) as TargetId[]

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
export const MESSAGES: Record<MessageKind, { name: string, inside: string, color: ColorToken }> = {
  echo: { name: "Pedido de eco", inside: "ICMP tipo 8", color: "packet" },
  reply: { name: "Resposta de eco", inside: "ICMP tipo 0", color: "layer-network" },
  exceeded: { name: "Tempo excedido", inside: "ICMP tipo 11", color: "danger" },
  unreachable: { name: "Destino inalcançável", inside: "ICMP tipo 3", color: "danger" },
  syn: { name: "Pedido de conexão", inside: "TCP SYN", color: "layer-transport" },
  "syn-ack": { name: "Conexão aceita", inside: "TCP SYN-ACK", color: "layer-transport" },
}
export const PING_LEGEND: readonly LegendItem[] = [
  { color: "packet", label: "Pedido" },
  { color: "layer-network", label: "Resposta" },
  { color: "danger", label: "Aviso de erro" },
]
export const ECHO_LEGEND: readonly LegendItem[] = [{ color: "layer-network", label: "Resposta" }]

/** Fields that the reader decides on when answering an echo request. */
export const ECHO_FIELDS = [
  { id: "addresses", name: "Endereços IP", request: "de Você para Servidor", keep: "Manter", change: "Trocar entre si" },
  { id: "type", name: "Tipo", request: "8, pedido", keep: "Manter 8", change: "Mudar para 0" },
  { id: "checksum", name: "Checksum", request: "", keep: "Manter", change: "Recalcular" },
  { id: "identifier", name: "Identificador", request: "0x1c2a", keep: "Manter", change: "Sortear outro" },
  { id: "sequence", name: "Sequência", request: "3", keep: "Manter 3", change: "Somar 1" },
  { id: "data", name: "Dados", request: "abcdefghijklmnop", keep: "Manter", change: "Escrever outros" },
] as const
export type EchoFieldId = (typeof ECHO_FIELDS)[number]["id"]

/** The request on the table: what the program that sent it wrote. */
export const ECHO_REQUEST = { identifier: 0x1c2a, sequence: 3, data: "abcdefghijklmnop" }
/** What the reader may write instead. */
export const ECHO_CHANGES = { identifier: 0x5d07, sequence: 4, data: "ola, tudo certo?" }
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

export type LanPlace = "you" | "switch" | "phone" | "tv" | "router" | "shop" | "blog"
export const LAN_PLACES: Record<LanPlace, string> = {
  you: "Você",
  switch: "Switch",
  phone: "Celular",
  tv: "TV",
  router: "Roteador de casa",
  shop: "loja.example",
  blog: "blog.example",
}
/** Who has an address in the house. The MACs are reserved for examples (RFC 7042). */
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

export const NEIGHBOR_TARGETS = {
  phone: { name: "Celular", address: LAN_HOSTS.phone.address },
  tv: { name: "TV", address: LAN_HOSTS.tv.address },
  nobody: { name: "Endereço sem dono", address: "192.168.0.99" },
  shop: { name: "loja.example", address: "192.0.2.10" },
  blog: { name: "blog.example", address: "198.51.100.80" },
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

export const NEIGHBOR_LEGEND: readonly LegendItem[] = [
  { color: "layer-link", label: "ARP" },
  { color: "packet", label: "Pedido de eco" },
  { color: "layer-network", label: "Resposta de eco" },
]

/* ---- What the time is made of. Distances in kilometers, times in milliseconds ---- */

export const TRIP_MEDIA = [
  { id: "fiber", label: "Fibra" },
  { id: "low", label: "Satélite baixo" },
  { id: "high", label: "Satélite alto" },
] as const
export type TripMedium = (typeof TRIP_MEDIA)[number]["id"]

/** Kilometers per second: in glass, about two thirds of the speed in a vacuum. */
export const SIGNAL_SPEED = { glass: 200_000, vacuum: 299_792 }
export const EARTH_RADIUS = 6371
/** Height of the satellites. The high one is geostationary. */
export const ORBITS = { low: 550, high: 35_786 }

export const TRIP_DISTANCES = [
  { km: 0.01, label: "10 m" },
  { km: 100, label: "100 km" },
  { km: 1000, label: "1.000 km" },
  { km: 10_000, label: "10.000 km" },
] as const
/** Bits per second. */
export const TRIP_RATES = [
  { rate: 56_000, label: "56 kb/s" },
  { rate: 1_000_000, label: "1 Mb/s" },
  { rate: 10_000_000, label: "10 Mb/s" },
  { rate: 100_000_000, label: "100 Mb/s" },
  { rate: 1_000_000_000, label: "1 Gb/s" },
] as const
/** Bytes of the IP packet: what ping sends by default on Linux, and the most that Ethernet takes. */
export const TRIP_SIZES = [
  { size: 84, label: "84 bytes" },
  { size: 1500, label: "1.500 bytes" },
] as const
export const TRIP_START = { medium: "fiber", distance: 1000, rate: 10_000_000, size: 84 } as const

/** Goals of the missions: rate raised this many times, for a gain under this share, and a far place reached in time. */
export const TRIP_GOALS = { timesFaster: 10, smallGain: 0.05, farAway: 10_000, roundTrip: 90 }
/** A ping lasts longer on the screen the longer it is, but far less than in proportion. Seconds. */
export const TRIP_SCREEN = { base: 2.6, perTenfold: 0.6 }
export const TRIPS_SHOWN = 4

export type TripPart = "transmission" | "propagation"
export const TRIP_PARTS: Record<TripPart, { label: string, color: ColorToken }> = {
  transmission: { label: "Pôr os bits no meio", color: "chart-orange" },
  propagation: { label: "Viagem", color: "chart-teal" },
}
export const TRIP_LEGEND: readonly LegendItem[] = [
  { color: "packet", label: "Bits do pedido" },
  { color: "layer-network", label: "Bits da resposta" },
]

/* ---- Filtering ICMP at the door ---- */

export type FilterPlace = "outside" | "transit" | "provider" | "firewall" | "server" | "staff"
export const FILTER_PLACES: Record<FilterPlace, string> = {
  outside: "De fora",
  transit: "Trânsito",
  provider: "Provedor",
  firewall: "Firewall",
  server: "Servidor",
  staff: "Funcionária",
}

export const RULE_ACTIONS = { allow: "Permitir", limit: "Limitar", block: "Bloquear" } as const
export type RuleAction = keyof typeof RULE_ACTIONS

/** ICMP messages that arrive from outside, each with its own rule. */
export const FILTER_RULES = [
  { id: "request", label: "Pedido de eco (8)", actions: ["allow", "limit", "block"] },
  { id: "reply", label: "Resposta de eco (0)", actions: ["allow", "block"] },
  { id: "tooBig", label: "Pacote grande (3, cód. 4)", actions: ["allow", "block"] },
  { id: "expired", label: "Tempo excedido (11)", actions: ["allow", "block"] },
] as const satisfies readonly { id: string, label: string, actions: readonly RuleAction[] }[]
export type FilterMessage = (typeof FILTER_RULES)[number]["id"]
export const OPEN_POLICY: Record<FilterMessage, RuleAction> = {
  request: "allow",
  reply: "allow",
  tooBig: "allow",
  expired: "allow",
}

/** What a limited message may do: so many at once, and then so many per second. */
export const ICMP_LIMIT = { burst: 5, perSecond: 10 }

export const FILTER_TESTS = [
  { id: "sweep", label: "Varredura" },
  { id: "flood", label: "Inundação" },
  { id: "page", label: "Página pesada" },
  { id: "route", label: "Traceroute" },
] as const
export type FilterTestId = (typeof FILTER_TESTS)[number]["id"]

/** Someone asks every address of a range. Only some have a computer. */
export const SWEEP = { addresses: 12, inUse: [2, 4, 7, 9, 11], perSecond: 200 }
/** One second of echo requests, drawn as a few cubes. */
export const FLOOD = { requests: 1000, seconds: 1, cubes: 20 }
/** Bytes of the packets of the page, the most that the narrow link takes, and how often the server insists. */
export const HEAVY_PAGE = { packet: 1500, narrowLink: 1400, attempts: 3 }

export const FILTER_LEGEND: readonly LegendItem[] = [
  { color: "packet", label: "Pedido de eco" },
  { color: "layer-network", label: "Resposta de eco" },
  { color: "danger", label: "Aviso da rede" },
  { color: "layer-transport", label: "Página" },
]
