import type { PlaceId } from "@/constants/ping"
import { atHeight, onScreen } from "@/scenes/shared/isometric"
import type { DeviceKind, Vec3, View } from "@/scenes/shared/types"

export const VIEW: View = { width: 21.5, height: 12 }
export const MESSAGE = { height: 1.5, size: 0.7, labelHeight: 0.35 }
/** Part of the link that a lost packet crosses, and how far it falls. */
export const LOSS = { at: 0.5, drop: 1.6 }

type Place = { kind: DeviceKind, position: Vec3, scale: number, labelHeight: number }

/** The way zigzags, so that names beside each other do not overlap. */
export const PLACE_LAYOUT: Record<PlaceId, Place> = {
  client: { kind: "laptop", position: onScreen(-8.4, 1.4), scale: 0.9, labelHeight: 2.5 },
  home: { kind: "home-router", position: onScreen(-5, -1.2), scale: 0.95, labelHeight: 2.4 },
  provider: { kind: "core-router", position: onScreen(-1.7, 1.4), scale: 1, labelHeight: 1.8 },
  transit: { kind: "core-router", position: onScreen(1.6, -1.2), scale: 1, labelHeight: 1.8 },
  border: { kind: "core-router", position: onScreen(4.9, 1.4), scale: 1, labelHeight: 1.8 },
  server: { kind: "server", position: onScreen(8.3, -1), scale: 0.65, labelHeight: 3.6 },
}

export const ANCHORS: Record<string, Vec3> = Object.fromEntries(
  Object.entries(PLACE_LAYOUT).map(([id, { position, labelHeight }]) => [id, atHeight(position, labelHeight)]),
)
