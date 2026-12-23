import { HOST, INITIAL_LINKS, PACKET_SPEED, ROUTERS, SERVER, type RouterId } from "@/constants/routing"
import { atHeight, between, onScreen } from "@/scenes/shared/isometric"
import type { Vec3, View } from "@/scenes/shared/types"

export const VIEW: View = { width: 21.6, height: 14.5 }
/** High enough to clear the routers at both ends. */
export const PACKET = { height: 1.35, size: 0.6 }

/** Laid out for the screen, so that links and their costs do not overlap. */
export const POSITIONS: Readonly<Record<RouterId | typeof HOST | typeof SERVER, Vec3>> = {
  host: onScreen(-8, 4.4),
  A: onScreen(-7, 0),
  B: onScreen(-3.5, -3.4),
  C: onScreen(-3.5, 3.4),
  D: onScreen(0, 0),
  E: onScreen(3.5, -3.4),
  F: onScreen(3.5, 3.4),
  G: onScreen(7, 0),
  server: onScreen(8, 4.4),
}

export const ANCHORS: Record<string, Vec3> = Object.fromEntries([
  ...ROUTERS.map((id) => [id, atHeight(POSITIONS[id], 1.9)]),
  ...INITIAL_LINKS.map(({ id, a, b }) => [id, between(POSITIONS[a], POSITIONS[b], 0.5, 0.3)]),
])

export const positionOf = (id: string) => POSITIONS[id as keyof typeof POSITIONS]

/** Seconds to cross a link, so that packets keep one speed on screen. */
export function travelTime(from: string, to: string) {
  const [x1, , z1] = positionOf(from)
  const [x2, , z2] = positionOf(to)
  return Math.hypot(x2 - x1, z2 - z1) / PACKET_SPEED
}
