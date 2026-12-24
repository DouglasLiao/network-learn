import { ACCESS_POINT, FLOOR, NEIGHBOR, WALLS, type Point } from "@/constants/wifi"
import type { Vec3, View } from "@/scenes/shared/types"

/** One world unit is one meter. The middle lies between the house and the router of the neighbor. */
const MIDDLE = { x: 9.2, z: 4.2 }
export const COVERAGE_VIEW: View = { width: 20.5, height: 13 }

export const onFloor = ({ x, z }: Point, height = 0): Vec3 => [x - MIDDLE.x, height, z - MIDDLE.z]

export const TILE = { size: 0.94, thickness: 0.12 }
export const HOUSE = {
  center: onFloor({ x: FLOOR.columns / 2, z: FLOOR.rows / 2 }, -0.25),
  size: [FLOOR.columns + 0.4, 0.3, FLOOR.rows + 0.4] as const,
}
export const NEXT_DOOR = { center: onFloor({ x: 17.4, z: 4 }, -0.25), size: [3.6, 0.3, 8.4] as const }

const WALL = { height: 0.9, thickness: 0.18 }
export const WALL_BLOCKS = WALLS.map(({ from, to }) => ({
  center: onFloor({ x: (from.x + to.x) / 2, z: (from.z + to.z) / 2 }, WALL.height / 2),
  size: [
    to.x - from.x + WALL.thickness,
    WALL.height,
    to.z - from.z + WALL.thickness,
  ] as const,
}))

export const ROUTER_SPOT = { position: onFloor(ACCESS_POINT), scale: 0.6, label: onFloor(ACCESS_POINT, 1.9) }
export const NEIGHBOR_SPOT = { position: onFloor(NEIGHBOR), scale: 0.6, label: onFloor(NEIGHBOR, 1.9) }
export const LAPTOP = { scale: 0.55, labelHeight: 2.3 }
/** Data on the way to the notebook: one cube for so many Mb/s, crossing in so many seconds. */
export const FLOW = { perCube: 40, max: 12, size: 0.26, height: 1.3, period: 1.6 }
/** Longest move of the pointer, in pixels, that still counts as a click and not as a turn of the camera. */
export const CLICK_SLACK = 4
