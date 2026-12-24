import type { ColorToken } from "@/constants/colors"

export const SENDER = "ana@casa.example"
export const SENDER_SERVER = "correio.casa.example"
export const RECIPIENT_SERVER = "correio.loja.example"
export const RECIPIENT_DOMAIN = "loja.example"

/** The second one is a slip of the finger: nobody has that mailbox. */
export const RECIPIENTS = [
  { id: "bia", address: "bia@loja.example", exists: true },
  { id: "typo", address: "bai@loja.example", exists: false },
] as const
export type RecipientId = (typeof RECIPIENTS)[number]["id"]

/** Minutes. The first wait and the limit are the ones that RFC 5321 suggests. */
export const RETRY = { first: 30, longest: 240, giveUp: 5 * 24 * 60 }
export const TIME_STEPS = [
  { id: "halfHour", minutes: 30 },
  { id: "day", minutes: 24 * 60 },
] as const
/** Most letters that wait at once. */
export const QUEUE_LIMIT = 3

export type MailPlace = "ana" | "outbox" | "dns" | "inbox"

export type MailTone = "ask" | "answer" | "error"
export const MAIL_COLORS: Record<MailTone, ColorToken> = { ask: "packet", answer: "layer-network", error: "danger" }
type LegendEntry = { id: string, color: ColorToken }
export const MAIL_LEGEND = [
  { id: "sender", color: "packet" },
  { id: "responder", color: "layer-network" },
  { id: "failure", color: "danger" },
] as const satisfies readonly LegendEntry[]
/** Seconds that each line stays on the way. */
export const MAIL_TIME_ON_SCREEN = { min: 0.7, max: 0.7 }

/* ---- One connection for each stretch, which may be cut ---- */

export const RELAY_PLACES = ["ana", "outbox", "inbox"] as const
export type RelayPlace = (typeof RELAY_PLACES)[number]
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
export const CUT_ZONES = ["early", "gap", "late"] as const satisfies readonly CutZone[]
export const CUT_ZONE_COLORS: Record<CutZone, ColorToken> = { early: "chart-orange", gap: "danger", late: "chart-teal" }
export const RELAY_LEGEND = [
  { id: "sender", color: "packet" },
  { id: "responder", color: "layer-network" },
  { id: "connection", color: "layer-transport" },
] as const satisfies readonly LegendEntry[]

/* ---- From the name of a domain to a server that answers ---- */

/**
 * Computers of the domain that can receive its mail. `site` is the one of the domain itself. The short names are the
 * same in every language.
 */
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

export const ROUTE_PLACES = ["outbox", "dns", "near", "far", "main", "backup", "site"] as const
export type RoutePlace = (typeof ROUTE_PLACES)[number]
export const ROUTE_BATCHES = [1, 6] as const
export const ROUTE_QUEUE_LIMIT = 6
export const ROUTE_SEED = 5
export const ROUTE_LEGEND = [
  { id: "sender", color: "packet" },
  { id: "responder", color: "layer-network" },
  { id: "dropped", color: "danger" },
] as const satisfies readonly LegendEntry[]

/* ---- Whether the sender is who it says ---- */

export const HOME_DOMAIN = "casa.example"
/** One letter apart, and registered by Eva. */
export const LOOKALIKE_DOMAIN = "caza.example"
export const SENDER_DOMAINS = [HOME_DOMAIN, LOOKALIKE_DOMAIN] as const
export type SenderDomain = (typeof SENDER_DOMAINS)[number]

export const SENDER_ADDRESSES = { ana: "192.0.2.25", eva: "203.0.113.66", forwarder: "198.51.100.40" } as const
/** Old address of Bia, whose mail goes on to the current one. */
export const FORWARDED_ADDRESS = "bia@faculdade.example"
export const SENDERS = ["ana", "eva"] as const
export type SenderId = (typeof SENDERS)[number]

export const POLICIES = ["none", "quarantine", "reject"] as const
export type Policy = (typeof POLICIES)[number]

export type Verdict = "inbox" | "spam" | "rejected"

export const IDENTITY_PLACES = ["ana", "eva", "forwarder", "dns", "gate", "inbox", "spam"] as const
export type IdentityPlace = (typeof IDENTITY_PLACES)[number]

/* ---- One mailbox, two screens ---- */

export const MAILBOX_PLACES = ["phone", "server", "laptop"] as const
export type MailboxPlace = (typeof MAILBOX_PLACES)[number]
export type DeviceId = Exclude<MailboxPlace, "server">
export const DEVICE_IDS = ["phone", "laptop"] as const satisfies readonly DeviceId[]
export const ACCESS_PROTOCOLS = ["imap", "pop-delete", "pop-keep"] as const
export type AccessProtocol = (typeof ACCESS_PROTOCOLS)[number]
/** Every message that may arrive, in order. The interface knows the subject of each one. */
export const SUBJECT_IDS = ["hi", "photos", "invitation", "bill"] as const
/** How many are there at the start. */
export const FIRST_MAILS = 2

export const MAIL_STATUSES = ["unread", "read", "archived"] as const
export type MailStatus = (typeof MAIL_STATUSES)[number]
export const MAIL_STATUS_COLORS: Record<MailStatus, ColorToken> = {
  unread: "packet",
  read: "scene-cable",
  archived: "chart-violet",
}
