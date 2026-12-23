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
