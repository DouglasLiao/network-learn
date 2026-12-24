import type { DiagnosisPlace } from "@/constants/wifi"
import { onScreen } from "@/scenes/shared/isometric"
import type { DeviceKind, Vec3, View } from "@/scenes/shared/types"

export const DIAGNOSIS_VIEW: View = { width: 18, height: 11 }

type Spot = { kind: DeviceKind, position: Vec3, scale: number, labelHeight: number }

export const DIAGNOSIS_SPOTS: Record<DiagnosisPlace, Spot> = {
  laptop: { kind: "laptop", position: onScreen(-6.6, 0.9), scale: 1, labelHeight: 2.7 },
  router: { kind: "home-router", position: onScreen(-2.4, -0.7), scale: 1.1, labelHeight: 2.7 },
  provider: { kind: "core-router", position: onScreen(1.4, 0.8), scale: 1, labelHeight: 1.8 },
  outside: { kind: "server", position: onScreen(4.4, -1.8), scale: 0.55, labelHeight: 3 },
  site: { kind: "server", position: onScreen(6.8, 1.1), scale: 0.55, labelHeight: 3 },
}
/** The notebook has none: it talks by radio. */
export const DIAGNOSIS_CABLES: readonly (readonly [DiagnosisPlace, DiagnosisPlace])[] = [
  ["router", "provider"],
  ["provider", "outside"],
  ["provider", "site"],
]
export const PROBE = { size: 0.6, height: 1.5 }
export const HOME_RADIO = { height: 1.6, reach: 4.5 }
