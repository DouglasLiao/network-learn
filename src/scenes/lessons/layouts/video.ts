import type { DistanceId } from "@/constants/video"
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
