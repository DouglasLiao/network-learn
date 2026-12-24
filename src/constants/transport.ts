import type { ColorToken } from "@/constants/colors"
import type { TcpOptions } from "@/engines/transport/simulation"

export const DEFAULT_OPTIONS: TcpOptions = { receiverWindow: 16, lossRate: 0, size: Infinity, seed: 1 }

/** Times of the simulation are in round trips, and sizes in segments. */
export const ONE_WAY_DELAY = 0.5
/** Gap between consecutive segments leaving the sender. */
export const TRANSMISSION_TIME = 0.04
export const BASE_TIMEOUT = 2.5
export const MAX_TIMEOUT = 20
export const INITIAL_SSTHRESH = 8
/** Duplicate ACKs that stand for a loss (RFC 5681). */
export const DUPLICATE_ACK_THRESHOLD = 3
export const HISTORY_LIMIT = 600
export const EVENT_LIMIT = 30

/** Bytes of data in a full segment over Ethernet. */
export const SEGMENT_SIZE = 1460
/** Kilobytes. */
export const FILE_SIZES = [
  { size: 30, amount: 30, unit: "kB" },
  { size: 150, amount: 150, unit: "kB" },
  { size: 1500, amount: 1.5, unit: "MB" },
]
export const INITIAL_FILE_SIZE = 150

/** First sequence number of each side. Real ones are random. */
export const INITIAL_SEQUENCE = { client: 1000, server: 5000 }

export const ROUND_TRIPS_PER_SECOND = 0.5
export const RECEIVER_WINDOW_RANGE = { min: 2, max: 20 }
export const MAX_LOSS_PERCENT = 20

export const TRANSPORT_LEGEND = [
  { color: "layer-transport", id: "segment" },
  { color: "packet", id: "retransmission" },
  { color: "layer-network", id: "ack" },
  { color: "ink", id: "control" },
  { color: "danger", id: "lost" },
] as const satisfies readonly { color: ColorToken, id: string }[]

/** Drawing area of the window chart, in SVG units. */
export const CHART = { width: 400, height: 170, plot: { left: 26, right: 392, top: 12, bottom: 146 } }
/** Round trips visible at once. */
export const CHART_SPAN = 30
/** Smallest value at the top of the scale, in segments. */
export const CHART_MIN_TOP = 16

/** Segments shown in the sliding window, and how many of them are already confirmed. */
export const STRIP_CELLS = 26
export const STRIP_PAST_CELLS = 3
export const CELL_STATES = ["confirmed", "in-flight", "available", "buffered", "missing"] as const
