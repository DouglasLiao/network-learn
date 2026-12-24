import type { ColorToken } from "@/constants/colors"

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

export const TUNNEL_PLACES = ["you", "cafe", "isp", "gateway", "internal", "site"] as const
export type TunnelPlace = (typeof TUNNEL_PLACES)[number]

export const TUNNEL_ROUTES = ["off", "company", "all"] as const
export type TunnelRoute = (typeof TUNNEL_ROUTES)[number]

export const TARGETS = ["internal", "site"] as const
export type TargetId = (typeof TARGETS)[number]

/** Bytes of the original packet, headers included. */
export const PACKET_SIZES = [600, 1400, 1500] as const
/** Largest packet that a link carries, in bytes. */
export const LINK_LIMIT = 1500
/**
 * What ESP adds in tunnel mode with AES-GCM over UDP, in bytes: new IP and UDP headers, SPI and number, random value,
 * two closing fields and the integrity check. The rest is filling, to a multiple of `align`.
 */
export const ESP_BYTES = { ip: 20, udp: 8, header: 8, iv: 8, trailer: 2, check: 16, align: 4 }

export const PACKET_TONES = ["plain", "sealed", "lost"] as const
export type PacketTone = (typeof PACKET_TONES)[number]
export const PACKET_COLORS: Record<PacketTone, ColorToken> = { plain: "packet", sealed: "layer-link", lost: "danger" }

/* ---- Under attack ---- */

export const SPY_PLACES = ["you", "eve", "gateway", "internal"] as const
export type SpyPlace = (typeof SPY_PLACES)[number]

/** With nothing but the tunnel, or with one of the protocols of IPsec. */
export const PROTECTIONS = ["none", "ah", "esp"] as const
export type Protection = (typeof PROTECTIONS)[number]

export const EVE_ACTIONS = ["watch", "alter", "hold"] as const
export type EveAction = (typeof EVE_ACTIONS)[number]

/** Numbers that the receiver still accepts behind the highest one. Real ones keep at least 32, usually 64 or more. */
export const REPLAY_WINDOW = 8
/** Packets sent at once, enough to leave any held one out of the window. */
export const BURST = REPLAY_WINDOW
/** Numbers in the strip under the stage. */
export const STRIP_LENGTH = 16

export const SPY_TONES = ["readable", "sealed", "attack", "lost"] as const
export type SpyTone = (typeof SPY_TONES)[number]
export const SPY_COLORS: Record<SpyTone, ColorToken> = {
  readable: "packet",
  sealed: "layer-link",
  attack: "layer-transport",
  lost: "danger",
}

/* ---- Who answers for the names ---- */

export const NAME_PLACES = ["you", "cafe", "gateway", "office", "public", "internal", "site"] as const
export type NamePlace = (typeof NAME_PLACES)[number]
/** Who may learn the name of a site along the way. */
export const WITNESSES = ["cafe", "office", "public"] as const

export const RESOLVERS = ["cafe", "office", "split"] as const
export type ResolverChoice = (typeof RESOLVERS)[number]

/** The VPN is always on here. */
export const NAME_ROUTES = ["company", "all"] as const satisfies readonly TunnelRoute[]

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

export const NAME_TONES = ["plain", "sealed", "failed"] as const
export type NameTone = (typeof NAME_TONES)[number]
export const NAME_COLORS: Record<NameTone, ColorToken> = { plain: "packet", sealed: "layer-link", failed: "danger" }
/** Seconds that each step stays on the way. */
export const NAME_TIME_ON_SCREEN = { min: 0.95, max: 0.95 }

/* ---- One TCP inside another. Times in seconds, data in segments ---- */

export const CARRIERS = ["udp", "tcp"] as const
export type Carrier = (typeof CARRIERS)[number]
export const DOWNLOADS = ["1", "4"] as const
export type DownloadCount = (typeof DOWNLOADS)[number]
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
export const PIECE_TONES = ["first", "again", "held", "lost"] as const
export type PieceTone = (typeof PIECE_TONES)[number]
export const PIECE_COLORS: Record<PieceTone, ColorToken> = {
  first: "layer-transport",
  again: "packet",
  held: "chart-violet",
  lost: "danger",
}
/** Drawing area of the chart, in SVG units. */
export const STACK_CHART = { width: 380, height: 140, plot: { left: 38, right: 372, top: 12, bottom: 118 } }
export const CARRIER_COLORS: Record<Carrier, ColorToken> = { udp: "chart-teal", tcp: "chart-orange" }
export const STACK_HISTORY = 4

/* ---- At the door of the company ---- */

/** What the gateway agreed with each partner. The ranges are for the packet inside. */
export const ASSOCIATIONS = [
  { spi: "0x5a1c", partner: "ana", source: "10.8.0.7/32", destination: "10.0.0.0/24" },
  { spi: "0x7e02", partner: "branch", source: "10.2.0.0/16", destination: "10.0.0.0/24" },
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

export const WEB_KINDS = ["http", "https"] as const
export type WebKind = (typeof WEB_KINDS)[number]

export type DoorPlace = "tunnel" | "gateway" | "colleague" | "internal"
export const DOOR_TONES = ["wrapped", "http", "https", "refused"] as const
export const DOOR_COLORS: Record<(typeof DOOR_TONES)[number], ColorToken> = {
  wrapped: "layer-link",
  http: "packet",
  https: "layer-network",
  refused: "danger",
}
