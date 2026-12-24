import type { ColorToken } from "@/constants/colors"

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

export const NETWORKS = [0.6, 2, 7, 25] as const
export const NETWORK_START = 7

/** Seconds of video shown in one second. */
export const PLAYER_SPEED = 8
/** Longest step of the simulation, in seconds, so that nothing is jumped over. */
export const PLAYER_STEP = 0.05

export type PartState = "ahead" | "loading" | "stored" | "watched" | "discarded"
export const PART_COLORS: Record<Exclude<PartState, "ahead">, ColorToken> = {
  loading: "packet",
  stored: "chart-violet",
  watched: "chart-teal",
  discarded: "chart-orange",
}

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
  { id: "near", roundTrip: 0.01 },
  { id: "country", roundTrip: 0.05 },
  { id: "far", roundTrip: 0.2 },
] as const
export type DistanceId = (typeof DISTANCES)[number]["id"]

export const FETCH_MODES = ["fresh", "reused", "together"] as const
export type FetchMode = (typeof FETCH_MODES)[number]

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
export const PHASE_COLORS: Record<PhaseKind, ColorToken> = {
  open: "chart-orange",
  ask: "chart-violet",
  send: "chart-teal",
}
export const RATE_CHART = { width: 380, height: 150, plot: { left: 34, right: 374, top: 12, bottom: 122 }, strip: 6 }

/* ---- Made-up films, shared by the copies and by the sizes ---- */

export const FILMS = [
  { id: "farol", color: "chart-orange" },
  { id: "trem", color: "chart-teal" },
  { id: "gato", color: "chart-violet" },
  { id: "ilha", color: "chart-amber" },
] as const satisfies readonly { id: string, color: ColorToken }[]
export type FilmId = (typeof FILMS)[number]["id"]

/* ---- Copies in many cities. Times in milliseconds ---- */

export const COPY_SERVERS = ["city", "other", "abroad"] as const
export type CopyServerId = (typeof COPY_SERVERS)[number]
export type PlaceId = CopyServerId | "origin"

/** Round trip between two places. Who watches is always in the city. */
export const TRIPS: Record<PlaceId, Record<PlaceId, number>> = {
  city: { city: 10, other: 50, abroad: 200, origin: 300 },
  other: { city: 50, other: 10, abroad: 180, origin: 280 },
  abroad: { city: 200, other: 180, abroad: 10, origin: 120 },
  origin: { city: 300, other: 280, abroad: 120, origin: 10 },
}
/** Round trip between any resolver and the name server of the CDN, which is in many places too. */
export const CDN_DNS_TRIP = 20
/** Films that fit in each server. */
export const COPY_SPACE = 2

export const RESOLVERS = [
  { id: "provider", place: "city", tellsClient: false },
  { id: "distant", place: "abroad", tellsClient: false },
  { id: "distant-tells", place: "abroad", tellsClient: true },
] as const satisfies readonly { id: string, place: CopyServerId, tellsClient: boolean }[]
export type ResolverId = (typeof RESOLVERS)[number]["id"]

export const HEALTHS = ["ready", "full", "down"] as const
export type Health = (typeof HEALTHS)[number]

export const COPY_START = {
  film: "farol",
  resolver: "provider",
  health: { city: "ready", other: "ready", abroad: "ready" },
} as const
/** Seconds that a step stays on screen: a fixed part, so that short ones can be seen, and more for each millisecond. */
export const COPY_STEP_TIME = { fixed: 0.3, perMillisecond: 0.004 }
/** How many earlier requests stay in the table. */
export const COPY_HISTORY = 4

/* ---- Recognizing a film by its sizes, in kilobytes ---- */

/** Parts of 4 s in a single quality. All films open with the same vignette, and the first two are much alike. */
export const FILM_SIZES: Record<FilmId, readonly number[]> = {
  farol: [1200, 2100, 1800, 2600, 3400, 1500, 2200, 3900, 1300, 2800, 1900, 3100, 2400, 1700, 3600, 2000],
  trem: [1200, 2100, 1800, 2700, 3300, 1600, 2300, 3800, 1200, 2900, 3500, 1400, 2600, 3200, 1800, 2500],
  gato: [1200, 2100, 1800, 1400, 2000, 3700, 1100, 1600, 3300, 2300, 1500, 3800, 1200, 2700, 3000, 1600],
  ilha: [1200, 2100, 1800, 3500, 2900, 2400, 3600, 1500, 2100, 1700, 3900, 2200, 3300, 1400, 2600, 3800],
}
export const SIZE_COUNT = 16
/** Every part grows up to a multiple of the block. The last one is larger than any part, so all become equal. */
export const PADDINGS = [0, 500, 1000, 2000, 4000] as const
export type PaddingBlock = (typeof PADDINGS)[number]
/** Headers add up to this share to what crosses the network, and the observer allows for a little more. */
export const HEADER_SHARE = 0.01
export const SIZE_TOLERANCE = 0.015
/** Seconds between two parts, on screen. */
export const SIZE_PERIOD = 0.7
export const SIZE_SEED = 138
/** Drawing area of the chart, in SVG units, and the top of its scale, in kilobytes. */
export const SIZE_CHART = { width: 380, height: 150, plot: { left: 34, right: 374, top: 12, bottom: 128 }, top: 4000 }

/* ---- From the file to the picture ---- */

export type FrameKind = "I" | "P" | "B"
/** Sizes in kilobytes. */
export const FRAME_KINDS: Record<FrameKind, { size: number, color: ColorToken }> = {
  I: { size: 60, color: "chart-teal" },
  P: { size: 20, color: "chart-violet" },
  B: { size: 8, color: "chart-orange" },
}
/** One second of film. */
export const FRAME_COUNT = 24
export const FRAME_RATE = 24
/** With B frames, one in this many is an I or a P. */
export const ANCHOR_GAP = 3
export const GROUP_SIZES = [6, 12, 24] as const
export type GroupSize = (typeof GROUP_SIZES)[number]
export const FRAME_MODES = ["decode", "damage"] as const
export type FrameMode = (typeof FRAME_MODES)[number]
export const FRAMES_START = { group: 12, withB: true } as const
/** Frames shown per second when the clip runs in slow motion. */
export const SLOW_FRAME_RATE = 6
/** The mission of the jump: which frame to show, counted from 1, and how many may be decoded. */
export const JUMP_GOAL = { frame: 20, decoded: 5 }
/** Pictures that a single frame has to spoil. */
export const DAMAGE_GOAL = 12
