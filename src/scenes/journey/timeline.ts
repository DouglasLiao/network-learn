import { MathUtils, Vector3 } from "three"

import { STOPS, type HeaderId } from "@/content/lessons"

import { CAMERA_MOVE, SHOTS, TRAVEL } from "./shots"

const LAST = STOPS.length - 1

export const stopIndexAt = (progress: number) => MathUtils.clamp(Math.floor(progress), 0, LAST)
export const shotAt = (index: number) => SHOTS[STOPS[index].id]
export const headersAt = (index: number): readonly HeaderId[] => STOPS[index].headers

export type Framing = { target: Vector3, width: number, height: number }

const nextTarget = new Vector3()

/** Writes the camera framing for a journey position (0 = first stop, 1 = second...). */
export function frameAt(progress: number, out: Framing) {
  const index = stopIndexAt(progress)
  const from = shotAt(index)
  const to = shotAt(Math.min(index + 1, LAST))
  const blend = MathUtils.smootherstep(progress - index, ...CAMERA_MOVE)

  out.target.set(...from.target).lerp(nextTarget.set(...to.target), blend)
  out.width = MathUtils.lerp(from.view.width, to.view.width, blend)
  out.height = MathUtils.lerp(from.view.height, to.view.height, blend)
}

const segmentEnd = new Vector3()

/** Writes the packet position for a journey position. */
export function packetAt(progress: number, out: Vector3) {
  const index = stopIndexAt(progress)
  const { path, hop = 0 } = shotAt(index)
  const segments = path.length - 1
  if (segments === 0) return out.set(...path[0])

  const travelled = MathUtils.smoothstep(progress - index, ...TRAVEL) * segments
  const segment = Math.min(Math.floor(travelled), segments - 1)
  const t = travelled - segment

  out.set(...path[segment]).lerp(segmentEnd.set(...path[segment + 1]), t)
  out.y += Math.sin(t * Math.PI) * hop
  return out
}
