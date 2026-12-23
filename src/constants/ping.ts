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
