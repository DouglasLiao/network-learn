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
