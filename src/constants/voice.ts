import type { ColorToken, LegendItem } from "@/constants/colors"

/* ---- Making it ring ---- */

export const CALLEE = "beto@voz.example"

/** Where the phone of the callee is on, and its address there. */
export const PHONE_PLACES = {
  home: { name: "Em casa", short: "casa", address: "203.0.113.20" },
  work: { name: "No trabalho", short: "trabalho", address: "198.51.100.7" },
} as const
export type PhonePlace = keyof typeof PHONE_PLACES
export const CALLER_ADDRESS = "192.0.2.10"

/** Audio formats, the preferred one first. */
export const CALLER_FORMATS = ["Opus", "G.711"] as const
export const CALLEE_FORMATS = [
  { id: "modern", label: "Opus e G.711", formats: ["Opus", "G.711"] },
  { id: "classic", label: "Só G.711", formats: ["G.711"] },
  { id: "other", label: "Só G.729", formats: ["G.729"] },
] as const satisfies readonly { id: string, label: string, formats: readonly string[] }[]
export type FormatsId = (typeof CALLEE_FORMATS)[number]["id"]

export type CallParty = "ana" | "sip" | "beto"
export const CALL_PARTIES: Record<CallParty, string> = { ana: "Você", sip: "Servidor SIP", beto: "Beto" }

export type CallTone = "ask" | "answer" | "refusal"
export const CALL_COLORS: Record<CallTone, ColorToken> = { ask: "packet", answer: "layer-network", refusal: "danger" }
export const CALL_LEGEND: readonly LegendItem[] = [
  { color: "packet", label: "Pedido" },
  { color: "layer-network", label: "Resposta" },
  { color: "danger", label: "Recusa" },
  { color: "layer-transport", label: "Voz" },
]
/** Seconds that each message stays on the way. */
export const CALL_TIME_ON_SCREEN = { min: 0.9, max: 0.9 }

/* ---- Keeping the voice flowing. Times in milliseconds ---- */

/** Sound carried by each packet. */
export const PACKET_TIME = 20
/** Two seconds of speech. */
export const PACKET_COUNT = 100
/** Shortest trip between the two phones. */
export const BASE_DELAY = 60
/**
 * What a resend costs, on top of the usual trip: three more packets until the loss is noticed, then the warning back
 * and the packet again.
 */
export const RESEND_DELAY = 3 * PACKET_TIME + 2 * BASE_DELAY
export const JITTER_RANGE = { min: 0, max: 100, step: 10 }
export const LOSS_RANGE = { min: 0, max: 20 }
export const WAIT_RANGE = { min: 0, max: 300, step: 10 }
export const VOICE_START = { mode: "plain", jitter: 50, loss: 2, wait: 0 } as const

export const VOICE_MODES = [
  { id: "plain", label: "RTP" },
  { id: "copy", label: "Com cópia" },
  { id: "resend", label: "Como o TCP" },
] as const
export type VoiceMode = (typeof VOICE_MODES)[number]["id"]

/** Longest delay that goes unnoticed, and the longest that people put up with (ITU-T G.114). */
export const DELAY_LIMITS = { good: 150, bearable: 400 }
/** Least share of the speech that has to be heard, in percent. */
export const HEARD_LIMITS = { good: 97, bearable: 90 }

export type Fate = "heard" | "recovered" | "late" | "lost"
export const FATES: Record<Fate, { label: string, color: ColorToken }> = {
  heard: { label: "Tocado", color: "chart-teal" },
  recovered: { label: "Salvo pela cópia", color: "chart-violet" },
  late: { label: "Atrasado", color: "chart-orange" },
  lost: { label: "Perdido", color: "danger" },
}
export const VOICE_LEGEND: readonly LegendItem[] = [
  { color: "packet", label: "A caminho" },
  ...Object.values(FATES),
]

/** Simulated milliseconds shown in one second. */
export const VOICE_RATE = 350
export const VOICE_SEED = 7
/** Drawing area of the chart, in SVG units, and the least that its scale reaches, in milliseconds. */
export const DELAY_CHART = { width: 380, height: 150, plot: { left: 34, right: 374, top: 16, bottom: 130 }, minTop: 200 }
