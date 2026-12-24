import type { ColorToken, LegendItem } from "@/constants/colors"

export const SENDER = "ana@casa.example"
export const SENDER_SERVER = "correio.casa.example"
export const RECIPIENT_SERVER = "correio.loja.example"
export const RECIPIENT_DOMAIN = "loja.example"

/** The second one is a slip of the finger: nobody has that mailbox. */
export const RECIPIENTS = [
  { id: "bia", address: "bia@loja.example", label: "bia@loja.example", exists: true },
  { id: "typo", address: "bai@loja.example", label: "bai@loja.example (com erro)", exists: false },
] as const
export type RecipientId = (typeof RECIPIENTS)[number]["id"]

/** Minutes. The first wait and the limit are the ones that RFC 5321 suggests. */
export const RETRY = { first: 30, longest: 240, giveUp: 5 * 24 * 60 }
export const TIME_STEPS = [
  { minutes: 30, label: "30 min" },
  { minutes: 24 * 60, label: "1 dia" },
] as const
/** Most letters that wait at once. */
export const QUEUE_LIMIT = 3

export type MailPlace = "ana" | "outbox" | "dns" | "inbox"
export const MAIL_PLACES: Record<MailPlace, string> = {
  ana: "Você",
  outbox: "Seu servidor",
  dns: "DNS",
  inbox: "Servidor da Bia",
}

export type MailTone = "ask" | "answer" | "error"
export const MAIL_COLORS: Record<MailTone, ColorToken> = { ask: "packet", answer: "layer-network", error: "danger" }
export const MAIL_LEGEND: readonly LegendItem[] = [
  { color: "packet", label: "Quem envia" },
  { color: "layer-network", label: "Quem responde" },
  { color: "danger", label: "Falha" },
]
/** Seconds that each line stays on the way. */
export const MAIL_TIME_ON_SCREEN = { min: 0.7, max: 0.7 }

/* ---- One connection for each stretch, which may be cut ---- */

export type RelayPlace = "ana" | "outbox" | "inbox"
export const RELAY_PLACES: Record<RelayPlace, string> = {
  ana: MAIL_PLACES.ana,
  outbox: MAIL_PLACES.outbox,
  inbox: MAIL_PLACES.inbox,
}
/** Stretches of the way, each with a TCP connection of its own. */
export const HOPS = [
  { from: "ana", to: "outbox", port: 587 },
  { from: "outbox", to: "inbox", port: 25 },
] as const satisfies readonly { from: RelayPlace, to: RelayPlace, port: number }[]
export type HopIndex = 0 | 1

/**
 * When the connection was cut: before the receiver had the whole message, while only the receiver knew that it had, or
 * after both knew.
 */
export type CutZone = "early" | "gap" | "late"
export const CUT_ZONES: Record<CutZone, { label: string, color: ColorToken }> = {
  early: { label: "Só quem envia responde", color: "chart-orange" },
  gap: { label: "Os dois têm cópia", color: "danger" },
  late: { label: "Só quem recebeu responde", color: "chart-teal" },
}
export const RELAY_LEGEND: readonly LegendItem[] = [
  { color: "packet", label: "Quem envia" },
  { color: "layer-network", label: "Quem responde" },
  { color: "layer-transport", label: "Conexão TCP" },
]

/* ---- From the name of a domain to a server that answers ---- */

/** Computers of the domain that can receive its mail. `site` is the one of the domain itself. */
export const EXCHANGERS = {
  main: { short: "correio1", name: "correio1.loja.example", address: "203.0.113.11" },
  backup: { short: "correio2", name: "correio2.loja.example", address: "198.51.100.12" },
  site: { short: "site", name: RECIPIENT_DOMAIN, address: "203.0.113.80" },
} as const
export type ExchangerId = keyof typeof EXCHANGERS
export type ListedId = Exclude<ExchangerId, "site">
/** Lower numbers are tried first. */
export const PREFERENCES = [10, 20, 30] as const
export type Preference = (typeof PREFERENCES)[number]

export type RoutePlace = "outbox" | "dns" | "near" | "far" | ExchangerId
export const ROUTE_PLACES: Record<RoutePlace, string> = {
  outbox: MAIL_PLACES.outbox,
  dns: MAIL_PLACES.dns,
  near: "Provedor",
  far: "Roteador da loja",
  main: EXCHANGERS.main.short,
  backup: EXCHANGERS.backup.short,
  site: EXCHANGERS.site.short,
}
export const ROUTE_BATCHES = [1, 6] as const
export const ROUTE_QUEUE_LIMIT = 6
export const ROUTE_SEED = 5
export const ROUTE_LEGEND: readonly LegendItem[] = [
  { color: "packet", label: "Quem envia" },
  { color: "layer-network", label: "Quem responde" },
  { color: "danger", label: "Pacote descartado" },
]

/* ---- Whether the sender is who it says ---- */

export const HOME_DOMAIN = "casa.example"
/** One letter apart, and registered by Eva. */
export const LOOKALIKE_DOMAIN = "caza.example"
export const SENDER_DOMAINS = [HOME_DOMAIN, LOOKALIKE_DOMAIN] as const
export type SenderDomain = (typeof SENDER_DOMAINS)[number]

export const SENDER_ADDRESSES = { ana: "192.0.2.25", eva: "203.0.113.66", forwarder: "198.51.100.40" } as const
export type SenderId = "ana" | "eva"
export const SENDERS = [
  { id: "ana", label: "Ana" },
  { id: "eva", label: "Eva" },
] as const satisfies readonly { id: SenderId, label: string }[]

export const POLICIES = [
  { id: "none", label: "none (só observar)" },
  { id: "quarantine", label: "quarantine (spam)" },
  { id: "reject", label: "reject (recusar)" },
] as const
export type Policy = (typeof POLICIES)[number]["id"]

export type Verdict = "inbox" | "spam" | "rejected"

export type IdentityPlace = SenderId | "forwarder" | "dns" | "gate" | "inbox" | "spam"
export const IDENTITY_PLACES: Record<IdentityPlace, string> = {
  ana: "Servidor da Ana",
  eva: "Eva",
  forwarder: "Faculdade",
  dns: MAIL_PLACES.dns,
  gate: MAIL_PLACES.inbox,
  inbox: "Entrada",
  spam: "Spam",
}

/* ---- One mailbox, two screens ---- */

export type MailboxPlace = "phone" | "server" | "laptop"
export type DeviceId = Exclude<MailboxPlace, "server">
export const DEVICE_IDS = ["phone", "laptop"] as const satisfies readonly DeviceId[]
export const MAILBOX_PLACES: Record<MailboxPlace, string> = {
  phone: "Celular",
  server: "Servidor",
  laptop: "Computador",
}
export const ACCESS_PROTOCOLS = [
  { id: "imap", label: "IMAP" },
  { id: "pop-delete", label: "POP3, baixa e apaga" },
  { id: "pop-keep", label: "POP3, baixa e deixa" },
] as const
export type AccessProtocol = (typeof ACCESS_PROTOCOLS)[number]["id"]
/** Every message that may arrive, in order. */
export const SUBJECTS = ["Oi!", "Fotos", "Convite", "Boleto"] as const
/** How many are there at the start. */
export const FIRST_MAILS = 2

export type MailStatus = "unread" | "read" | "archived"
export const MAIL_STATUS: Record<MailStatus, { label: string, color: ColorToken }> = {
  unread: { label: "Não lida", color: "packet" },
  read: { label: "Lida", color: "scene-cable" },
  archived: { label: "Arquivada", color: "chart-violet" },
}
export const MAILBOX_LEGEND: readonly LegendItem[] = Object.values(MAIL_STATUS)
