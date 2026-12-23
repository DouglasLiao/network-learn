import { atHeight, onScreen } from "@/scenes/shared/isometric"
import type { Vec3, View } from "@/scenes/shared/types"

export const VIEW: View = { width: 20, height: 12 }
export const SERVER_SCALE = 0.7
export const SENDER = onScreen(-8, 0)
export const RECEIVER = onScreen(8, 0)
export const MIDDLE = onScreen(0, 0)

/** The signal drawn over the cable. */
export const WAVE = { start: -6.2, end: 6.9, points: 200, height: 3.6, amplitude: 2, cubeSize: 0.16 }
/** What changes for the continuous waves: seconds to cross, height, cubes in each wave, and size of the samples. */
export const WAVE_TRAVEL = { time: 9, amplitude: 1.5, points: 280, sampleSize: 0.42 }
/** Noise values drawn once and reused. A prime number, so that the pattern does not show. */
export const NOISE_SAMPLES = 997

export const ANCHORS: Record<string, Vec3> = {
  sender: atHeight(SENDER, 2.8),
  middle: onScreen(0, 1.5),
  receiver: atHeight(RECEIVER, 3.9),
}
