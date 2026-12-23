import { BUS_POSITIONS, HOSTS, type HostId } from "@/constants/link"
import { atHeight, onScreen } from "@/scenes/shared/isometric"
import type { Vec3, View } from "@/scenes/shared/types"

export const VIEW: View = { width: 19.5, height: 13 }

/** Half the length of the cable, on the screen. */
const REACH = 7.2
export const CABLE = { points: 72, height: 0.75, cubeSize: 0.34, thickness: 0.3 }

/** Point of the cable at a fraction of its length. */
export const alongCable = (position: number, height = 0): Vec3 => onScreen((2 * position - 1) * REACH, 0, height)

/** Computers on alternate sides of the cable, right by the point where each one is attached. */
export const STATIONS = Object.fromEntries(
  HOSTS.map((id, i) => [id, onScreen((2 * BUS_POSITIONS[id] - 1) * REACH, i % 2 === 0 ? -3.4 : 3.2)]),
) as Record<HostId, Vec3>

export const ANCHORS: Record<string, Vec3> = Object.fromEntries(HOSTS.map((id) => [id, atHeight(STATIONS[id], 2.7)]))
