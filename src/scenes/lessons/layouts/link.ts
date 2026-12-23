import { HOSTS, type HostId } from "@/constants/link"
import { atHeight, onScreen } from "@/scenes/shared/isometric"
import type { Vec3, View } from "@/scenes/shared/types"

export const VIEW: View = { width: 17.5, height: 16 }
export const SWITCH = { position: [0, 0, 0] as Vec3, scale: 1.3 }
/** High enough to clear the switch. */
export const FRAME = { height: 1.6, size: 0.7 }

export const POSITIONS: Readonly<Record<HostId, Vec3>> = {
  A: onScreen(-6, -3.2),
  B: onScreen(6, -3.2),
  C: onScreen(-6, 3.2),
  D: onScreen(6, 3.2),
}

export const ANCHORS: Record<string, Vec3> = {
  switch: atHeight(SWITCH.position, 2.4),
  ...Object.fromEntries(HOSTS.map((id) => [id, atHeight(POSITIONS[id], 2.7)])),
}
