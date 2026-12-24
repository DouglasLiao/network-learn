import type { ColorToken, LegendItem } from "@/constants/colors"

/** Seconds that each step stays on the way. */
export const VPN_TIME_ON_SCREEN = { min: 1.1, max: 1.1 }

/* ---- A packet inside another ---- */

export const ADDRESSES = {
  laptop: "192.168.0.12",
  /** Shared by everyone at the café, and what the internet sees. */
  cafe: "192.0.2.30",
  gateway: "198.51.100.1",
  /** The laptop, as part of the network of the company. */
  tunnel: "10.8.0.7",
  internal: "10.0.0.5",
  site: "203.0.113.80",
} as const

export type TunnelPlace = "you" | "cafe" | "isp" | "gateway" | "internal" | "site"
export const TUNNEL_PLACES: Record<TunnelPlace, string> = {
  you: "Você",
  cafe: "Wi-Fi do café",
  isp: "Provedor",
  gateway: "Gateway da empresa",
  internal: "Servidor interno",
  site: "Site público",
}

export const TUNNEL_ROUTES = [
  { id: "off", label: "Desligada" },
  { id: "company", label: "Só a empresa" },
  { id: "all", label: "Tudo" },
] as const
export type TunnelRoute = (typeof TUNNEL_ROUTES)[number]["id"]

export const TARGETS = [
  { id: "internal", label: "Servidor interno" },
  { id: "site", label: "Site público" },
] as const
export type TargetId = (typeof TARGETS)[number]["id"]

/** Bytes of the original packet, headers included. */
export const PACKET_SIZES = [600, 1400, 1500] as const
/** Largest packet that a link carries, in bytes. */
export const LINK_LIMIT = 1500
/**
 * What ESP adds in tunnel mode with AES-GCM over UDP, in bytes: new IP and UDP headers, SPI and number, random value,
 * two closing fields and the integrity check. The rest is filling, to a multiple of `align`.
 */
export const ESP_BYTES = { ip: 20, udp: 8, header: 8, iv: 8, trailer: 2, check: 16, align: 4 }

export type PacketTone = "plain" | "sealed" | "lost"
export const PACKET_COLORS: Record<PacketTone, ColorToken> = { plain: "packet", sealed: "layer-link", lost: "danger" }
export const TUNNEL_LEGEND: readonly LegendItem[] = [
  { color: "packet", label: "Original" },
  { color: "layer-link", label: "Dentro de outro" },
  { color: "danger", label: "Descartado" },
]

/* ---- Under attack ---- */

export type SpyPlace = "you" | "eve" | "gateway" | "internal"
export const SPY_PLACES: Record<SpyPlace, string> = {
  you: "Você",
  eve: "Eva",
  gateway: "Gateway",
  internal: "Servidor interno",
}

export const PROTECTIONS = [
  { id: "none", label: "Só túnel" },
  { id: "ah", label: "AH" },
  { id: "esp", label: "ESP" },
] as const
export type Protection = (typeof PROTECTIONS)[number]["id"]

export const EVE_ACTIONS = [
  { id: "watch", label: "Só olha" },
  { id: "alter", label: "Altera" },
  { id: "hold", label: "Segura" },
] as const
export type EveAction = (typeof EVE_ACTIONS)[number]["id"]

/** Numbers that the receiver still accepts behind the highest one. Real ones keep at least 32, usually 64 or more. */
export const REPLAY_WINDOW = 8
/** Packets sent at once, enough to leave any held one out of the window. */
export const BURST = REPLAY_WINDOW
/** Numbers in the strip under the stage. */
export const STRIP_LENGTH = 16

export const ORDER = { original: "Pague R$ 100", altered: "Pague R$ 900" }

export type SpyTone = "readable" | "sealed" | "attack" | "lost"
export const SPY_COLORS: Record<SpyTone, ColorToken> = {
  readable: "packet",
  sealed: "layer-link",
  attack: "layer-transport",
  lost: "danger",
}
export const SPY_LEGEND: readonly LegendItem[] = [
  { color: "packet", label: "Legível" },
  { color: "layer-link", label: "Cifrado" },
  { color: "layer-transport", label: "Mexido por Eva" },
  { color: "danger", label: "Recusado" },
]

/* ---- Who answers for the names ---- */

export type NamePlace = "you" | "cafe" | "gateway" | "office" | "public" | "internal" | "site"
export const NAME_PLACES: Record<NamePlace, string> = {
  you: "Você",
  cafe: "Café",
  gateway: "Gateway",
  office: "DNS da empresa",
  public: "DNS público",
  internal: "Servidor interno",
  site: "Site público",
}

export const RESOLVERS = [
  { id: "cafe", label: "DNS do café" },
  { id: "office", label: "DNS da empresa" },
  { id: "split", label: "Dividido" },
] as const
export type ResolverChoice = (typeof RESOLVERS)[number]["id"]

/** The VPN is always on here. */
export const NAME_ROUTES = TUNNEL_ROUTES.filter(({ id }) => id !== "off")

/** With the names divided, what ends like this goes to the DNS of the company. */
export const COMPANY_DOMAIN = "empresa.example"
/** What each side answers. Null when it does not know the name. */
export const NAMES = {
  "intranet.empresa.example": { public: null, office: ADDRESSES.internal },
  "www.empresa.example": { public: "203.0.113.10", office: ADDRESSES.internal },
  "jornal.example": { public: ADDRESSES.site, office: null },
} as const satisfies Record<string, { public: string | null, office: string | null }>
export type SiteName = keyof typeof NAMES
export const SITE_NAMES = Object.keys(NAMES) as SiteName[]
export const RESOLVER_ADDRESSES = { cafe: "192.168.0.1", office: "10.0.0.53" }

export type NameTone = "plain" | "sealed" | "failed"
export const NAME_COLORS: Record<NameTone, ColorToken> = { plain: "packet", sealed: "layer-link", failed: "danger" }
export const NAME_LEGEND: readonly LegendItem[] = [
  { color: "packet", label: "Nome à vista" },
  { color: "layer-link", label: "Dentro do túnel" },
  { color: "danger", label: "Nome desconhecido" },
]
/** Seconds that each step stays on the way. */
export const NAME_TIME_ON_SCREEN = { min: 0.95, max: 0.95 }

/* ---- One TCP inside another. Times in seconds, data in segments ---- */

export const CARRIERS = [
  { id: "udp", label: "Sobre UDP" },
  { id: "tcp", label: "Sobre TCP" },
] as const
export type Carrier = (typeof CARRIERS)[number]["id"]
export const DOWNLOADS = [
  { id: "1", label: "1 download" },
  { id: "4", label: "4 downloads" },
] as const
export type DownloadCount = (typeof DOWNLOADS)[number]["id"]
export const TUNNEL_LOSS_RANGE = { min: 0, max: 5 }
export const STACK_START = { carrier: "udp", loss: 0, downloads: "4" } as const

/** Segments to deliver in all, shared by the downloads. */
export const STACK_SIZE = 480
/** Segments per second that the network carries. */
export const STACK_RATE = 100
export const STACK_ONE_WAY = 0.1
/** Both layers follow the same rules: first window for segments of this size (RFC 5681) and timer (RFC 6298). */
export const TCP_RULES = {
  firstWindow: 3,
  receiverWindow: 32,
  duplicateAcks: 3,
  minTimeout: 1,
  maxTimeout: 60,
  clockTick: 0.01,
}
export const STACK_SEED = 3

/** Slower over faster, at most, for two runs to count as a tie, and at least for one of them to have collapsed. */
export const STACK_RATIOS = { tie: 1.1, collapse: 2 }
/** Share of the file that has to cross the tunnel twice. */
export const REPEATED_SHARE = 0.1

/** Simulated seconds shown in one second. */
export const STACK_SPEED = 1.8
/** Simulated seconds that the stage gives to each crossing. The real ones would be over in a blink. */
export const STACK_FLIGHT = 0.6
export type PieceTone = "first" | "again" | "held" | "lost"
export const PIECES: Record<PieceTone, { label: string, color: ColorToken }> = {
  first: { label: "Parte do arquivo", color: "layer-transport" },
  again: { label: "Reenvio", color: "packet" },
  held: { label: "Presa atrás de outra", color: "chart-violet" },
  lost: { label: "Perdida", color: "danger" },
}
/** Drawing area of the chart, in SVG units. */
export const STACK_CHART = { width: 380, height: 140, plot: { left: 38, right: 372, top: 12, bottom: 118 } }
export const CARRIER_COLORS: Record<Carrier, ColorToken> = { udp: "chart-teal", tcp: "chart-orange" }
export const STACK_HISTORY = 4

/* ---- At the door of the company ---- */

/** What the gateway agreed with each partner. The ranges are for the packet inside. */
export const ASSOCIATIONS = [
  { spi: "0x5a1c", partner: "Notebook da Ana", source: "10.8.0.7/32", destination: "10.0.0.0/24" },
  { spi: "0x7e02", partner: "Filial", source: "10.2.0.0/16", destination: "10.0.0.0/24" },
] as const
export type Association = (typeof ASSOCIATIONS)[number]

/** Packets that reach the gateway, over and over. */
export const ARRIVALS = [
  { spi: "0x5a1c", outer: ADDRESSES.cafe, source: ADDRESSES.tunnel, destination: ADDRESSES.internal },
  { spi: "0x7e02", outer: "203.0.113.200", source: ADDRESSES.tunnel, destination: ADDRESSES.internal },
  { spi: "0x33f0", outer: ADDRESSES.cafe, source: ADDRESSES.tunnel, destination: ADDRESSES.internal },
  { spi: "0x7e02", outer: "203.0.113.200", source: "10.2.0.15", destination: ADDRESSES.internal },
  { spi: "0x5a1c", outer: ADDRESSES.cafe, source: ADDRESSES.tunnel, destination: "10.0.9.4" },
] as const
/** Number of the first packet of each round. It grows from one packet to the next. */
export const FIRST_NUMBER = 118

export const WEB_KINDS = [
  { id: "http", label: "Site com HTTP" },
  { id: "https", label: "Site com HTTPS" },
] as const
export type WebKind = (typeof WEB_KINDS)[number]["id"]
export const WEB_REQUEST = "GET /salarios"

export type DoorPlace = "tunnel" | "gateway" | "colleague" | "internal"
export const DOOR_COLORS: Record<"wrapped" | WebKind | "refused", ColorToken> = {
  wrapped: "layer-link",
  http: "packet",
  https: "layer-network",
  refused: "danger",
}
export const DOOR_LEGEND: readonly LegendItem[] = [
  { color: "layer-link", label: "Fechado pela VPN" },
  { color: "packet", label: "Aberto" },
  { color: "layer-network", label: "Fechado pelo HTTPS" },
  { color: "danger", label: "Recusado" },
]
