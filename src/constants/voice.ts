import type { ColorToken } from "@/constants/colors"

type LegendEntry = { id: string, color: ColorToken }

/* ---- Making it ring ---- */

export const CALLEE = "beto@voz.example"

/** Where the phone of the callee is on, and its address there. */
export const PHONE_PLACES = {
  home: { address: "203.0.113.20" },
  work: { address: "198.51.100.7" },
} as const
export type PhonePlace = keyof typeof PHONE_PLACES
export const CALLER_ADDRESS = "192.0.2.10"

/** Audio formats, the preferred one first. */
export const CALLER_FORMATS = ["Opus", "G.711"] as const
export const CALLEE_FORMATS = [
  { id: "modern", formats: ["Opus", "G.711"] },
  { id: "classic", formats: ["G.711"] },
  { id: "other", formats: ["G.729"] },
] as const satisfies readonly { id: string, formats: readonly string[] }[]
export type FormatsId = (typeof CALLEE_FORMATS)[number]["id"]

export type CallParty = "ana" | "sip" | "beto"

export type CallTone = "ask" | "answer" | "refusal"
export const CALL_COLORS: Record<CallTone, ColorToken> = { ask: "packet", answer: "layer-network", refusal: "danger" }
export const CALL_LEGEND = [
  { id: "ask", color: "packet" },
  { id: "answer", color: "layer-network" },
  { id: "refusal", color: "danger" },
  { id: "voice", color: "layer-transport" },
] as const satisfies readonly LegendEntry[]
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

export const VOICE_MODES = ["plain", "copy", "resend"] as const
export type VoiceMode = (typeof VOICE_MODES)[number]

/** Longest delay that goes unnoticed, and the longest that people put up with (ITU-T G.114). */
export const DELAY_LIMITS = { good: 150, bearable: 400 }
/** Least share of the speech that has to be heard, in percent. */
export const HEARD_LIMITS = { good: 97, bearable: 90 }

export const FATE_IDS = ["heard", "recovered", "late", "lost"] as const
export type Fate = (typeof FATE_IDS)[number]
export const FATES: Record<Fate, ColorToken> = {
  heard: "chart-teal",
  recovered: "chart-violet",
  late: "chart-orange",
  lost: "danger",
}
/** Color of what has not met its fate yet. */
export const PENDING_COLOR: ColorToken = "packet"

/** Simulated milliseconds shown in one second. */
export const VOICE_RATE = 350
export const VOICE_SEED = 7
/** Drawing area of the chart, in SVG units, and the least that its scale reaches, in milliseconds. */
export const DELAY_CHART = { width: 380, height: 150, plot: { left: 34, right: 374, top: 16, bottom: 130 }, minTop: 200 }

/* ---- One way out for everybody. Times in milliseconds, rates in kb/s, sizes in bytes ---- */

export const DISCIPLINES = ["single", "priority", "halves"] as const
export type Discipline = (typeof DISCIPLINES)[number]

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
export const TRAFFIC: Record<Traffic, ColorToken> = {
  mine: "packet",
  others: "chart-violet",
  download: "layer-network",
}
export const QUEUE_LEGEND = [
  { id: "mine", color: TRAFFIC.mine },
  { id: "others", color: TRAFFIC.others },
  { id: "download", color: TRAFFIC.download },
  { id: "dropped", color: "danger" },
] as const satisfies readonly LegendEntry[]
/** Simulated milliseconds shown in one second, and what a packet takes to come and to go. */
export const QUEUE_RATE = 220
export const QUEUE_TRAVEL = 90

/* ---- Getting in, and who listens ---- */

export const SECURITY_MODES = ["path", "spy"] as const
export type SecurityMode = (typeof SECURITY_MODES)[number]

export type Talker = "ana" | "beto"
export const PATH_PLACES = ["ana", "routerA", "server", "routerB", "beto"] as const
export type PathPlace = (typeof PATH_PLACES)[number]
/** Kinds of NAT that may be at the callee's, or none at all. */
export const CALLEE_NETWORKS = ["common", "strict", "public"] as const
export type CalleeNetwork = (typeof CALLEE_NETWORKS)[number]
/** Address given in the invitation: the one of the device, the one seen by STUN or the one of the relay. */
export const OFFERS = ["own", "stun", "relay"] as const
export type Offer = (typeof OFFERS)[number]

/** Addresses inside each house, the ones of the routers, and the one of the server. */
export const INSIDE = { ana: "192.168.0.10:40000", beto: "192.168.1.20:40000" }
export const OUTSIDE = { ana: CALLER_ADDRESS, beto: PHONE_PLACES.home.address }
export const HELPER = "198.51.100.50:3478"
/** First door that each router lends, and the one of the relay. */
export const FIRST_DOOR = { ana: 61001, beto: 62001 }

export type PathTone = "setup" | "voice" | "blocked"
export const PATH_TONES: Record<PathTone, ColorToken> = { setup: "packet", voice: "layer-transport", blocked: "danger" }
export const PATH_LEGEND = [
  { id: "setup", color: "packet" },
  { id: "voice", color: "layer-transport" },
  { id: "blocked", color: "danger" },
  { id: "open", color: "scene-led" },
] as const satisfies readonly LegendEntry[]
export const PATH_TIME_ON_SCREEN = { min: 0.8, max: 0.8 }

export const CIPHERS = ["plain", "sealed"] as const
export type CipherId = (typeof CIPHERS)[number]
/** Bit rate of the sound. */
export const CODINGS = ["fixed", "variable"] as const
export type Coding = (typeof CODINGS)[number]

export const TAP_START = { cipher: "plain", coding: "fixed", call: 0 } as const

/**
 * What Beto may say, as syllables: the packet where each one starts, how many it takes, and how loud it is (0 to 1).
 * The text of each sentence, in every language, must have these syllables, with the stress on the loud ones.
 */
export const SENTENCES = [
  { id: "yes", syllables: [[8, 14, 1]] },
  {
    id: "busy",
    syllables: [[6, 5, 0.5], [12, 7, 0.95], [20, 5, 0.5], [30, 9, 1], [44, 7, 0.95], [52, 5, 0.45]],
  },
  { id: "come", syllables: [[8, 7, 0.95], [16, 5, 0.5], [28, 12, 1]] },
] as const
export const SENTENCE_PACKETS = 64
export const SENTENCE_SEED = 3
/** Sound samples drawn for each packet. */
export const DRAWN_SAMPLES = 8
/** Sound in each packet, in bytes: always the same, or from silence to the loudest. */
export const SOUND_BYTES = { fixed: 160, variable: { silence: 6, loud: 90 } }
/** Seal that SRTP adds to each packet. */
export const SEAL_BYTES = 10
export const TAP_LEGEND = [
  { id: "plain", color: "layer-transport" },
  { id: "sealed", color: "layer-link" },
] as const satisfies readonly LegendEntry[]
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
  { id: "storm", from: 3, to: 7 },
  { id: "worse", from: 6, to: TALK_SHAPE.phrases },
  { id: "calm", from: 0, to: 0 },
] as const
export type WeatherId = (typeof WEATHERS)[number]["id"]

export const LOSS_KINDS = ["none", "spread", "burst"] as const
export type LossKind = (typeof LOSS_KINDS)[number]
/** Chance of losing each packet, or of starting a sequence of lost ones. */
export const TALK_LOSS = { spread: 0.06, burst: 0.018, burstLength: 6 }

export const WAIT_MODES = ["fixed", "adaptive"] as const
export type WaitMode = (typeof WAIT_MODES)[number]
/** Weight of the newest packet in the averages (the u of the formula). */
export const MEMORIES = [
  { id: "long", weight: 0.01 },
  { id: "medium", weight: 0.05 },
  { id: "short", weight: 0.3 },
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

export const TALK_FATE_IDS = ["heard", "hidden", "late", "lost"] as const
export type TalkFate = (typeof TALK_FATE_IDS)[number]
export const TALK_FATES: Record<TalkFate, ColorToken> = {
  heard: FATES.heard,
  hidden: "chart-violet",
  late: FATES.late,
  lost: FATES.lost,
}
export const TALK_RATE = 700
export const TALK_SEED = 21
export const TALK_HISTORY = 4
