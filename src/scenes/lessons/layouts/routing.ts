import { HOST, INITIAL_LINKS, PACKET_SPEED, ROUTERS, SERVER, type RouterId } from "@/constants/routing"
import type { Ends } from "@/engines/routing/network"
import { atHeight, between, onScreen } from "@/scenes/shared/isometric"
import type { Vec3, View } from "@/scenes/shared/types"

export const VIEW: View = { width: 21.6, height: 14.5 }
/** High enough to clear the routers at both ends. */
export const PACKET = { height: 1.35, size: 0.6 }
/** Height of the text that follows a packet: below it, away from the names of the routers. */
export const PACKET_LABEL_HEIGHT = 0.1

/** Laid out for the screen, so that links and their costs do not overlap. */
export const POSITIONS: Readonly<Record<RouterId, Vec3>> = {
  A: onScreen(-7, 0),
  B: onScreen(-3.5, -3.4),
  C: onScreen(-3.5, 3.4),
  D: onScreen(0, 0),
  E: onScreen(3.5, -3.4),
  F: onScreen(3.5, 3.4),
  G: onScreen(7, 0),
}

/** Free ground beside each router, for the host attached to it. Even a tall server hides no router there. */
export const HOST_PLACES: Readonly<Record<RouterId, Vec3>> = {
  A: onScreen(-8, 4.4),
  B: onScreen(-7.4, -2.8),
  C: onScreen(-1.3, 6.2),
  D: onScreen(3.5, 1.2),
  E: onScreen(7.4, -2.8),
  F: onScreen(5.7, 6),
  G: onScreen(8, 4.4),
}

export const ANCHORS: Record<string, Vec3> = Object.fromEntries([
  ...ROUTERS.map((id) => [id, atHeight(POSITIONS[id], 1.9)]),
  ...INITIAL_LINKS.map(({ id, a, b }) => [id, between(POSITIONS[a], POSITIONS[b], 0.5, 0.3)]),
])

/** Position of a router or of one of the two hosts, which stand beside the ends of the route. */
export function positionOf(id: string, { source, destination }: Ends) {
  if (id === HOST) return HOST_PLACES[source]
  if (id === SERVER) return HOST_PLACES[destination]
  return POSITIONS[id as RouterId]
}

/** Seconds to cross a link, so that packets keep one speed on screen. */
export const travelTimeFor = (ends: Ends) => (from: string, to: string) => {
  const [x1, , z1] = positionOf(from, ends)
  const [x2, , z2] = positionOf(to, ends)
  return Math.hypot(x2 - x1, z2 - z1) / PACKET_SPEED
}
