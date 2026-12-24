import { MathUtils, Vector3 } from "three"

import { TRIP } from "@/constants/scene"
import type { StopId } from "@/content/lessons"
import type { Vec3 } from "@/scenes/shared/types"

import { shotAt } from "./world"

const start = new Vector3()
const end = new Vector3()

const distance = (from: Vec3, to: Vec3) => start.set(...from).distanceTo(end.set(...to))

/** Seconds from the first waypoint to the last. */
const travelTime = (length: number) => Math.max(TRIP.minTime, length / TRIP.speed)

const lengths = (path: readonly Vec3[]) => path.slice(1).map((to, i) => distance(path[i], to))
const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0)

/** Writes the point at a fraction of the way along the path, at the same speed on every stretch. */
function pointAlong(path: readonly Vec3[], hop: number, fraction: number, out: Vector3) {
  const stretches = lengths(path)
  let left = fraction * sum(stretches)
  let i = 0
  while (i < stretches.length - 1 && left > stretches[i]) left -= stretches[i++]

  const t = Math.min(1, left / stretches[i])
  out.set(...path[i]).lerp(end.set(...path[i + 1]), t)
  out.y += Math.sin(t * Math.PI) * hop
}

/** Seconds after which the packet is at the end of its path, before it vanishes. */
export function arrivalAt(stop: StopId) {
  const { path } = shotAt(stop)
  return TRIP.fade + (path.length === 1 ? 0 : travelTime(sum(lengths(path))))
}

/**
 * Writes where the packet is some seconds after its trip began, and returns its size, from 0 to 1. The trip repeats:
 * the packet shows up, crosses the path, rests at the end and vanishes. Without a path, it stays in place.
 */
export function packetAt(stop: StopId, seconds: number, out: Vector3) {
  const { path, hop = 0 } = shotAt(stop)
  if (path.length === 1) {
    out.set(...path[0])
    return Math.min(1, seconds / TRIP.fade)
  }

  const travel = travelTime(sum(lengths(path)))
  const total = TRIP.fade + travel + TRIP.rest + TRIP.fade
  const time = seconds % total
  pointAlong(path, hop, MathUtils.smoothstep(time, TRIP.fade, TRIP.fade + travel), out)
  return Math.min(1, time / TRIP.fade, (total - time) / TRIP.fade)
}
