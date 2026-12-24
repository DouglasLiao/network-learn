import type { TripMedium } from "@/constants/ping"
import { atHeight, onScreen } from "@/scenes/shared/isometric"
import type { Vec3, View } from "@/scenes/shared/types"

export const TRIP_VIEW: View = { width: 19.5, height: 12 }
export const TRIP_PLATE: { size: Vec3, position: Vec3 } = { size: [18.6, 0.3, 6], position: onScreen(0, 2, -0.15) }
export const TRIP_ENDS = { client: onScreen(-7.4, 2), server: onScreen(7.4, 2) }
export const TRIP_LABEL_HEIGHTS = { client: -1.3, server: -1.3 }
export const SERVER_SCALE = 0.55

/** Satellites on each way, out of scale: the high one is 65 times higher than the low ones. */
export const SATELLITES: Record<TripMedium, readonly Vec3[]> = {
  fiber: [],
  low: [onScreen(-4.6, 2, 4.4), onScreen(0, 2, 4.8), onScreen(4.6, 2, 4.4)],
  high: [onScreen(0, 2, 7.4)],
}
/** Corners of a way, from the client on. Its ends stay at the height of the cable or of the dish. */
const pathOf = (medium: TripMedium, height: number): readonly Vec3[] => [
  atHeight(TRIP_ENDS.client, height),
  ...SATELLITES[medium],
  atHeight(TRIP_ENDS.server, height),
]
export const TRIP_PATHS: Record<TripMedium, readonly Vec3[]> = {
  fiber: pathOf("fiber", 0.35),
  low: pathOf("low", 1.6),
  high: pathOf("high", 1.6),
}
/** Where the length of the way is written. */
export const WAY_LABELS: Record<TripMedium, Vec3> = {
  fiber: onScreen(0, 2, 1.6),
  low: onScreen(0, 2, 3.2),
  high: onScreen(0, 2, 4.4),
}
/** Pieces that a way full of bits is drawn with. */
export const BITS = { pieces: 56, size: 0.3 }
