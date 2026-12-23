import type { LegendItem } from "@/constants/colors"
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

export const OUTCOME_TEXT: Record<Outcome, string> = {
  delivered: "recebeu",
  "delivered-corrupted": "recebeu com erro",
  ignored: "ignorou",
}
