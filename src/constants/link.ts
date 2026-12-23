import type { LegendItem } from "@/constants/colors"
import type { StationStatus } from "@/engines/link/shared-medium"
import type { LanState, Outcome } from "@/engines/link/switched-lan"

/** In port order: A is on port 1. */
export const HOSTS = ["A", "B", "C", "D"] as const
export type HostId = (typeof HOSTS)[number]

export const BROADCAST = "broadcast"

/** x⁴ + x + 1, small enough to follow by hand. */
export const GENERATOR = "10011"
/** Letter G in ASCII. */
export const DATA = "01000111"

/** Seconds to cross a cable. */
export const CABLE_TIME = 1.1
/** Seconds that a discarded frame takes to fall out of sight. */
export const DISCARD_VISIBLE_FOR = 0.6
/** The two networks of the lesson. */
export const LINK_MODES = [
  { id: "switch", label: "Switch" },
  { id: "bus", label: "Cabo compartilhado" },
] as const
export type LinkMode = (typeof LINK_MODES)[number]["id"]

/** Where each computer touches the shared cable, from one end to the other. */
export const BUS_POSITIONS: Readonly<Record<HostId, number>> = { A: 0, B: 1 / 3, C: 2 / 3, D: 1 }
/** The times of the shared cable are in slots. A slot is a round trip between the two ends. */
export const END_TO_END = 0.5
/** A frame has to last at least one slot, or its sender could stop listening before the news of a collision. */
export const FRAME_SLOTS = 2
export const JAM_SLOTS = 0.2
export const MAX_ATTEMPTS = 16
/** The range of the draw stops doubling after this many collisions. */
export const MAX_BACKOFF_EXPONENT = 10
export const MEDIUM_STEP = 1 / 64
/** Real duration of a slot at 10 Mb/s, and on the screen. */
export const SLOT_MICROSECONDS = 51.2
export const SLOT_SECONDS = 1.6
/** Latest draws kept in the table. */
export const DRAWS_SHOWN = 6

export const STATUS_TEXT: Record<StationStatus, string> = {
  idle: "ouvindo",
  waiting: "na espera",
  sending: "enviando",
  jamming: "colisão!",
  "backing-off": "em recuo",
}

/** With reduced motion, frames arrive almost at once. */
export const REDUCED_MOTION_SPEED = 20

export const EMPTY_LAN: LanState = {
  table: {},
  outcomes: {},
  lastEvent: null,
  flooded: 0,
  forwarded: 0,
  rejected: 0,
  delivered: 0,
  undetected: 0,
}

export const LINK_LEGEND: readonly LegendItem[] = [
  { color: "layer-link", label: "Quadro" },
  { color: "danger", label: "Com erro" },
  { color: "ink-muted", label: "Ignorado" },
]

export const BUS_LEGEND: readonly LegendItem[] = [
  { color: "layer-link", label: "Quadro" },
  { color: "danger", label: "Colisão" },
]

export const OUTCOME_TEXT: Record<Outcome, string> = {
  delivered: "recebeu",
  "delivered-corrupted": "recebeu com erro",
  ignored: "ignorou",
}
