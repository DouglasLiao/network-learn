import { onScreen } from "@/scenes/shared/isometric"
import type { DeviceKind, Vec3, View } from "@/scenes/shared/types"

export const VIEW: View = { width: 17, height: 12 }
export const MESSAGE = { height: 1.6, size: 0.65 }

export type AirPlace = { id: string, kind: DeviceKind, position: Vec3, scale: number, labelHeight: number }

/** The router in the middle of who may talk to it, and of who only listens. */
export const JOIN_PLACES: readonly AirPlace[] = [
  { id: "laptop", kind: "laptop", position: onScreen(-5.6, 0.2), scale: 1, labelHeight: 2.7 },
  { id: "router", kind: "home-router", position: onScreen(0.6, -1.6), scale: 1.2, labelHeight: 2.8 },
  { id: "eve", kind: "laptop", position: onScreen(4.8, 1.8), scale: 0.85, labelHeight: 2.4 },
]

export const HOME_PLACES: readonly AirPlace[] = [
  { id: "router", kind: "home-router", position: onScreen(0, 0), scale: 1.2, labelHeight: 2.8 },
  { id: "laptop", kind: "laptop", position: onScreen(-5.6, -1.6), scale: 0.85, labelHeight: 2.4 },
  { id: "phone", kind: "phone", position: onScreen(-5, 2.3), scale: 0.75, labelHeight: 2.4 },
  { id: "tv", kind: "tv", position: onScreen(5.2, -1.6), scale: 0.9, labelHeight: 3 },
  { id: "guest", kind: "laptop", position: onScreen(5, 2.3), scale: 0.85, labelHeight: 2.4 },
]

/** The false network stands between the notebook and the site, and the real one is farther away. */
export const TWIN_PLACES: readonly AirPlace[] = [
  { id: "laptop", kind: "laptop", position: onScreen(-5.6, 0.8), scale: 1, labelHeight: 2.7 },
  { id: "router", kind: "home-router", position: onScreen(-1.2, -2.6), scale: 0.9, labelHeight: 2.4 },
  { id: "twin", kind: "home-router", position: onScreen(1, 1.4), scale: 1.2, labelHeight: 2.8 },
  { id: "site", kind: "server", position: onScreen(6, -0.6), scale: 0.7, labelHeight: 3.7 },
]

/** What Eva recorded, in a pile beside her. */
export const RECORDED = { center: onScreen(7.5, 1.8), size: 0.8, up: 0.95 }
