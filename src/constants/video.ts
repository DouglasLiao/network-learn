import type { ColorToken, LegendItem } from "@/constants/colors"

/* ---- Choosing the quality. Times in seconds of video, rates in Mb/s ---- */

/** From the worst to the best. */
export const LEVELS = [
  { name: "360p", rate: 1 },
  { name: "720p", rate: 3 },
  { name: "1080p", rate: 5 },
  { name: "4K", rate: 16 },
] as const

/** Duration of each part, which is a file of its own in every quality. */
export const PART_TIME = 4
export const PART_COUNT = 40
export const VIDEO_TIME = PART_TIME * PART_COUNT
/** The player stops asking when the next part would not fit in this much. */
export const BUFFER_LIMIT = 30
/** Stored video needed to begin, or to go on after a stall. */
export const BUFFER_TO_PLAY = PART_TIME
/** Below this, the player is careful. */
export const LOW_BUFFER = 10
/** Share of the measured rate that the automatic choice dares to use, usually and with little video stored. */
export const CAUTION = { usual: 0.8, low: 0.5 }
/** Seconds that a change of the network takes to weigh on the measurement. */
export const MEASURE_TIME = 2
/** From the request to the first byte, in seconds. */
export const REQUEST_TIME = 0.04
/** Seconds between samples of the chart. */
export const SAMPLE_TIME = 0.5
export const SKIP_TIME = 40
/** Seconds of video thrown away that a mission asks for. */
export const WASTE_GOAL = 20

export const NETWORKS = [
  { rate: 0.6, label: "0,6 Mb/s" },
  { rate: 2, label: "2 Mb/s" },
  { rate: 7, label: "7 Mb/s" },
  { rate: 25, label: "25 Mb/s" },
] as const
export const NETWORK_START = 7

/** Seconds of video shown in one second. */
export const PLAYER_SPEED = 8
/** Longest step of the simulation, in seconds, so that nothing is jumped over. */
export const PLAYER_STEP = 0.05

export type PartState = "ahead" | "loading" | "stored" | "watched" | "discarded"
export const PART_STATES: Record<Exclude<PartState, "ahead">, { label: string, color: ColorToken }> = {
  loading: { label: "Baixando", color: "packet" },
  stored: { label: "Guardada", color: "chart-violet" },
  watched: { label: "Assistida", color: "chart-teal" },
  discarded: { label: "Jogada fora", color: "chart-orange" },
}
export const PLAYER_LEGEND: readonly LegendItem[] = [PART_STATES.loading, PART_STATES.stored]

/** Drawing area of the charts, in SVG units. */
export const BUFFER_CHART = { width: 380, height: 150, plot: { left: 34, right: 374, top: 12, bottom: 130 }, top: 40 }

/* ---- Using the connection well. Times in seconds, rates in Mb/s ---- */

export const LINK_RATE = 20
/** Quality of the video being fetched, and how much of it. */
export const FETCH_RATE = 5
export const FETCH_TIME = 40
/** Segments that a new connection may send in the first round (RFC 6928). */
export const FIRST_WINDOW = 10
/** Megabits in a full segment. */
export const SEGMENT_MEGABITS = (1460 * 8) / 1e6
/** Round trips to open a connection: one for TCP and one for TLS 1.3. */
export const OPENING_TRIPS = 2

export const DISTANCES = [
  { id: "near", label: "Na sua cidade", short: "Perto", roundTrip: 0.01 },
  { id: "country", label: "No seu país", short: "País", roundTrip: 0.05 },
  { id: "far", label: "Além do oceano", short: "Longe", roundTrip: 0.2 },
] as const
export type DistanceId = (typeof DISTANCES)[number]["id"]

export const FETCH_MODES = [
  { id: "fresh", label: "Conexão nova" },
  { id: "reused", label: "Mesma conexão" },
  { id: "together", label: "Pedidos juntos" },
] as const
export type FetchMode = (typeof FETCH_MODES)[number]["id"]

export const PART_SIZES = [2, 4, 10] as const
export type PartSize = (typeof PART_SIZES)[number]
export const FETCH_START = { mode: "fresh", distance: "country", part: 4 } as const

/** Simulated seconds shown in one second. */
export const FETCH_SPEED = 4
/** How many earlier downloads stay in the table. */
export const FETCH_HISTORY = 4
/** Share of the link in use, in percent, that the missions ask for. */
export const USE_LIMITS = { waste: 50, good: 80 }

export type PhaseKind = "open" | "ask" | "send"
export const PHASES: Record<PhaseKind, { label: string, color: ColorToken }> = {
  open: { label: "Abrindo conexão", color: "chart-orange" },
  ask: { label: "Esperando resposta", color: "chart-violet" },
  send: { label: "Vídeo chegando", color: "chart-teal" },
}
export const FETCH_LEGEND: readonly LegendItem[] = Object.values(PHASES)
export const RATE_CHART = { width: 380, height: 150, plot: { left: 34, right: 374, top: 12, bottom: 122 }, strip: 6 }
