import type { ColorToken } from "@/constants/colors"

/** What the server knows about itself and about the connection. */
export const SERVER = {
  mac: "02:00:00:00:00:50",
  ip: "192.0.2.10",
  port: 80,
  host: "loja.example",
  paths: ["/", "/logo.png"],
  nextSequence: 1001,
} as const
/** Page that a request asks for and the server does not have. */
export const MISSING_PATH = "/promo"

export const DEFECTS = [
  "none",
  "frame-check",
  "closed-port",
  "missing-page",
  "other-machine",
  "header-checksum",
  "duplicate",
  "other-address",
  "missing-host",
  "segment-checksum",
] as const
export type Defect = (typeof DEFECTS)[number]

/** From the outside in, which is how the server opens them. */
export const LAYER_ORDER = ["eth", "ip", "tcp", "http"] as const
export type LayerId = (typeof LAYER_ORDER)[number]

/** What the inspection compares, in each layer. */
export type FieldId =
  | `eth-${"destination" | "type" | "check"}`
  | `ip-${"destination" | "protocol" | "check"}`
  | `tcp-${"port" | "sequence" | "check"}`
  | `http-${"request" | "path" | "host"}`

/** The names of the protocols are the same in every language. */
export const LAYERS: Record<LayerId, { label: string, color: ColorToken }> = {
  eth: { label: "Ethernet", color: "layer-link" },
  ip: { label: "IP", color: "layer-network" },
  tcp: { label: "TCP", color: "layer-transport" },
  http: { label: "HTTP", color: "layer-application" },
}

/** Bytes of each header, without options, and of the frame check at the end. */
export const ETH_SIZE = 14
export const IP_SIZE = 20
export const TCP_SIZE = 20
export const FCS_SIZE = 4

/** Bytes in each line of the dump. */
export const BYTES_PER_ROW = 16
