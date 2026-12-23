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
