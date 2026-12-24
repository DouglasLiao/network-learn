import type { Vector3 } from "three"

import type { Vec3 } from "@/scenes/shared/types"

/** Point at a share of the way along a line with corners, at the same speed on every stretch. */
export function pointAlong(points: readonly Vector3[], share: number): Vec3 {
  const stretches = points.slice(1).map((point, i) => point.distanceTo(points[i]))
  let left = share * stretches.reduce((total, stretch) => total + stretch, 0)
  let i = 0
  while (i < stretches.length - 1 && left > stretches[i]) left -= stretches[i++]
  const [from, to, t] = [points[i], points[i + 1], left / stretches[i]]
  return [from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t, from.z + (to.z - from.z) * t]
}
