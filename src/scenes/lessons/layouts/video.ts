import type { CopyServerId, DistanceId, FrameKind, PlaceId } from "@/constants/video"
import { onScreen } from "@/scenes/shared/isometric"
import type { Vec3, View } from "@/scenes/shared/types"

/* ---- Choosing the quality ---- */

export const PLAYER_VIEW: View = { width: 18, height: 12 }
export const SOURCE: Vec3 = onScreen(-6.6, -0.4)
export const TV: { position: Vec3, scale: number } = { position: onScreen(5, -1), scale: 1.7 }
/** Way of a part from the server to the shelf. */
export const DELIVERY = { from: onScreen(-5, 0.5, 1.6), to: onScreen(0.4, 0.5, 1.6) }
/** Size of a part, by its quality. */
export const PART_SIZE = [0.36, 0.5, 0.64, 0.82]
export const SHELF = { start: onScreen(-0.6, 2.1, 0.5), gap: 0.95, slots: 8 }
export const SHELF_TRAY = { center: onScreen(2.7, 2.1, 0.05), size: [8, 0.1, 1] as const }
/** Dots of the picture on the screen of the television, by quality. */
export const PICTURE = { columns: [5, 8, 11, 16], width: 3.1, height: 1.7, middle: 1.6, front: 0.1, speed: 1.6 }

/* ---- Using the connection well ---- */

export const FETCH_VIEW: View = { width: 19, height: 12 }
export const VIEWER: { position: Vec3, scale: number } = { position: onScreen(6.4, 1), scale: 1.2 }
/** The farther the server, the farther from the television. */
export const SERVERS: Record<DistanceId, Vec3> = {
  near: onScreen(1.6, -2.4),
  country: onScreen(-3, -1.4),
  far: onScreen(-7.4, 0.2),
}
export const SERVER_SCALE = 0.6
export const FLOW = { height: 1.5, perUnit: 1.3, size: 0.42, message: 0.7, speed: 5, rail: 0.35 }

/* ---- Copies in many cities ---- */

export const COPIES_VIEW: View = { width: 19.4, height: 10.5 }
/** From the farthest to the closest to who watches. */
export const COPY_PLACES: Record<PlaceId, Vec3> = {
  origin: onScreen(-7.4, -1.3),
  abroad: onScreen(-3.4, -1.3),
  other: onScreen(0.7, -1.3),
  city: onScreen(4.8, -1.3),
}
export const COPY_VIEWER: { position: Vec3, scale: number } = { position: onScreen(7.2, 1.5), scale: 0.85 }
export const CDN_DNS = onScreen(1.4, 1.3)
export const RESOLVER_PLACES: Record<CopyServerId, Vec3> = {
  city: onScreen(4.4, 2.3),
  other: onScreen(1.4, 2.3),
  abroad: onScreen(-1.7, 2.3),
}
export const COPY_SCALE = { server: 0.55, names: 0.45 }
/** Films in front of a server. */
export const COPY_SHELF = { down: 1, gap: 0.8, size: 0.6 }
export const COPY_TRIP = { height: 1.2, message: 0.4, film: 0.7 }

/* ---- Recognizing a film by its sizes ---- */

export const SIZES_VIEW: View = { width: 19, height: 10.5 }
export const SIZES_SERVER: { position: Vec3, scale: number } = { position: onScreen(-7.4, -1.4), scale: 0.6 }
export const SIZES_OBSERVER = onScreen(0, -1.6)
export const SIZES_TV: { position: Vec3, scale: number } = { position: onScreen(7.2, -1.4), scale: 0.95 }
export const SIZE_TRIP = { height: 1.6, smallest: 0.35, perKilobyte: 0.00018 }
/** Bars of what was seen, each beside the one of the catalog. */
export const SIZE_BARS = { start: -5.1, gap: 0.68, down: 1.9, width: 0.28, perKilobyte: 0.00072 }

/* ---- From the file to the picture ---- */

export const FRAMES_VIEW: View = { width: 19, height: 10.5 }
export const FRAMES_TV: { position: Vec3, scale: number } = { position: onScreen(6.3, -0.3), scale: 1.5 }
/** Frames stand in two rows. The heavier the kind, the taller. */
export const FRAME_ROWS = { perRow: 12, start: -8.5, gap: 0.94, downs: [-1.1, 1.8], width: 0.72, depth: 0.14, lift: 0.5 }
export const FRAME_HEIGHTS: Record<FrameKind, number> = { I: 1.6, P: 1.1, B: 0.7 }
/** Picture on the television: a sun that crosses the sky over some hills. */
export const FRAME_PICTURE = { columns: 18, rows: 10, sun: 2.2 }
