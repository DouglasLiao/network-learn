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

/* ---- One way out for everybody. Times in milliseconds, rates in kb/s, sizes in bytes ---- */

export const DISCIPLINES = [
  { id: "single", label: "Fila única" },
  { id: "priority", label: "Voz primeiro" },
  { id: "halves", label: "Meio a meio" },
] as const
export type Discipline = (typeof DISCIPLINES)[number]["id"]

export const LINK_RATES = [
  { rate: 512, label: "512 kb/s" },
  { rate: 1000, label: "1 Mb/s" },
  { rate: 2000, label: "2 Mb/s" },
  { rate: 10_000, label: "10 Mb/s" },
] as const
export const CALL_COUNTS = [1, 5, 10] as const
/** Packets that fit in each line. The one that is leaving is not in line anymore. */
export const ROOM_RANGE = { min: 5, max: 50, step: 5 }
export const QUEUE_START = { discipline: "single", rate: 10_000, calls: 1, room: 40 } as const

/** G.711 with the RTP, UDP and IPv4 headers, and the biggest packet of an Ethernet. */
export const PACKET_BYTES = { voice: 200, download: 1500 }
/** Bursts that come in from a fast network, between two moments of the run. */
export const DOWNLOAD = { from: 400, to: 1600, every: 103, burst: 10, spacing: 0.12 }
/** The other calls start their packets at their own moments, and shake a little on the way to the router. */
export const OTHER_CALLS = { shake: 4, seed: 11 }
/** What it takes to call it a problem: variation and waiting, and the percent of the voice thrown away. */
export const QUEUE_LIMITS = { variation: 40, wait: 20, lost: 5 }

export type Traffic = "mine" | "others" | "download"
export const TRAFFIC: Record<Traffic, { label: string, color: ColorToken }> = {
  mine: { label: "Sua voz", color: "packet" },
  others: { label: "Outras ligações", color: "chart-violet" },
  download: { label: "Download", color: "layer-network" },
}
export const QUEUE_LEGEND: readonly LegendItem[] = [
  ...Object.values(TRAFFIC),
  { color: "danger", label: "Descartado" },
]
/** Simulated milliseconds shown in one second, and what a packet takes to come and to go. */
export const QUEUE_RATE = 220
export const QUEUE_TRAVEL = 90

/* ---- Getting in, and who listens ---- */

export const SECURITY_MODES = [
  { id: "path", label: "Abrir caminho" },
  { id: "spy", label: "Quem escuta" },
] as const
export type SecurityMode = (typeof SECURITY_MODES)[number]["id"]

export type Talker = "ana" | "beto"
export type PathPlace = "ana" | "routerA" | "server" | "routerB" | "beto"
export const PATH_PLACES: Record<PathPlace, string> = {
  ana: "Você",
  routerA: "Seu roteador",
  server: "Servidor",
  routerB: "Roteador do Beto",
  beto: "Beto",
}
export const CALLEE_NETWORKS = [
  { id: "common", label: "NAT comum" },
  { id: "strict", label: "NAT exigente" },
  { id: "public", label: "IP público, sem barreira" },
] as const
export type CalleeNetwork = (typeof CALLEE_NETWORKS)[number]["id"]
export const OFFERS = [
  { id: "own", label: "O do aparelho" },
  { id: "stun", label: "Visto pelo STUN" },
  { id: "relay", label: "Do repasse (TURN)" },
] as const
export type Offer = (typeof OFFERS)[number]["id"]

/** Addresses inside each house, the ones of the routers, and the one of the server. */
export const INSIDE = { ana: "192.168.0.10:40000", beto: "192.168.1.20:40000" }
export const OUTSIDE = { ana: CALLER_ADDRESS, beto: PHONE_PLACES.home.address }
export const HELPER = "198.51.100.50:3478"
/** First door that each router lends, and the one of the relay. */
export const FIRST_DOOR = { ana: 61001, beto: 62001 }

export type PathTone = "setup" | "voice" | "blocked"
export const PATH_TONES: Record<PathTone, ColorToken> = { setup: "packet", voice: "layer-transport", blocked: "danger" }
export const PATH_LEGEND: readonly LegendItem[] = [
  { color: "packet", label: "Preparação" },
  { color: "layer-transport", label: "Voz" },
  { color: "danger", label: "Barrado" },
  { color: "scene-led", label: "Porta aberta" },
]
export const PATH_TIME_ON_SCREEN = { min: 0.8, max: 0.8 }

export const CIPHERS = [
  { id: "plain", label: "RTP" },
  { id: "sealed", label: "SRTP" },
] as const
export type CipherId = (typeof CIPHERS)[number]["id"]
export const CODINGS = [
  { id: "fixed", label: "Taxa fixa" },
  { id: "variable", label: "Taxa variável" },
] as const
export type Coding = (typeof CODINGS)[number]["id"]

export const TAP_START = { cipher: "plain", coding: "fixed", call: 0 } as const

/** What Beto may say, as syllables: the packet where each one starts, how many it takes, and how loud it is (0 to 1). */
export const SENTENCES = [
  { text: "Sim.", syllables: [[8, 14, 1]] },
  {
    text: "Agora não posso.",
    syllables: [[6, 5, 0.5], [12, 7, 0.95], [20, 5, 0.5], [30, 9, 1], [44, 7, 0.95], [52, 5, 0.45]],
  },
  { text: "Pode vir.", syllables: [[8, 7, 0.95], [16, 5, 0.5], [28, 12, 1]] },
] as const
export const SENTENCE_PACKETS = 64
export const SENTENCE_SEED = 3
/** Sound samples drawn for each packet. */
export const DRAWN_SAMPLES = 8
/** Sound in each packet, in bytes: always the same, or from silence to the loudest. */
export const SOUND_BYTES = { fixed: 160, variable: { silence: 6, loud: 90 } }
/** Seal that SRTP adds to each packet. */
export const SEAL_BYTES = 10
export const TAP_LEGEND: readonly LegendItem[] = [
  { color: "layer-transport", label: "Som legível" },
  { color: "layer-link", label: "Som cifrado" },
]
export const TAP_RATE = 260
/** Milliseconds between the two phones in this scene. */
export const TAP_TRAVEL = 400
export const TAP_CHART = { width: 380, height: 46 }

/* ---- A wait that adjusts itself. Times in milliseconds ---- */

/** A longer call: short sentences, with a silence after each one. */
export const TALK_SHAPE = { phrases: 12, packets: 30, silence: 300 }
export const PHRASE_TIME = TALK_SHAPE.packets * PACKET_TIME + TALK_SHAPE.silence

/** Shortest trip, and the most that the network adds to it. */
export const CALM = { base: BASE_DELAY, jitter: 30 }
export const STORM = { base: BASE_DELAY + 120, jitter: 80 }
/** Sentences spoken under the storm, from the first one to the one after the last. */
export const WEATHERS = [
  { id: "storm", label: "Piora e melhora", from: 3, to: 7 },
  { id: "worse", label: "Piora de vez", from: 6, to: TALK_SHAPE.phrases },
  { id: "calm", label: "Sempre calma", from: 0, to: 0 },
] as const
export type WeatherId = (typeof WEATHERS)[number]["id"]

export const LOSS_KINDS = [
  { id: "none", label: "Nenhuma" },
  { id: "spread", label: "Espalhada" },
  { id: "burst", label: "Em sequência" },
] as const
export type LossKind = (typeof LOSS_KINDS)[number]["id"]
/** Chance of losing each packet, or of starting a sequence of lost ones. */
export const TALK_LOSS = { spread: 0.06, burst: 0.018, burstLength: 6 }

export const WAIT_MODES = [
  { id: "fixed", label: "Fixa" },
  { id: "adaptive", label: "Adaptada" },
] as const
export type WaitMode = (typeof WAIT_MODES)[number]["id"]
/** Weight of the newest packet in the averages (the u of the formula). */
export const MEMORIES = [
  { weight: 0.01, label: "Longa (1%)" },
  { weight: 0.05, label: "Média (5%)" },
  { weight: 0.3, label: "Curta (30%)" },
] as const
export const MARGIN_RANGE = { min: 0, max: 6 }
/** What the receiver assumes before the first packet. */
export const FIRST_GUESS = { delay: BASE_DELAY + 10, deviation: 10 }
export const TALK_START = {
  waitMode: "fixed",
  wait: 40,
  memory: 0.05,
  margin: 4,
  weather: "storm",
  loss: "none",
  conceal: false,
} as const
/** Missing packets in a row that a repetition can hide. */
export const HIDDEN_LIMIT = 2
/**
 * Goals of the missions, in percent of the speech, and the average from mouth to ear. No fixed wait reaches the first
 * two together when the network gets worse and then better.
 */
export const TALK_GOALS = { heard: 90, delay: 220, disguised: 1, exposed: 2 }

export type TalkFate = "heard" | "hidden" | "late" | "lost"
export const TALK_FATES: Record<TalkFate, { label: string, color: ColorToken }> = {
  heard: FATES.heard,
  hidden: { label: "Disfarçado", color: "chart-violet" },
  late: FATES.late,
  lost: FATES.lost,
}
export const TALK_LEGEND: readonly LegendItem[] = [
  { color: "packet", label: "À espera da vez" },
  ...Object.values(TALK_FATES),
]
export const TALK_RATE = 700
export const TALK_SEED = 21
export const TALK_HISTORY = 4
