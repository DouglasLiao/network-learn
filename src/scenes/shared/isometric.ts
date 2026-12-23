import type { Vec3 } from "./types"

/**
 * Ground position that shows up at (right, down) from the center in the isometric view, for
 * layouts drawn for the screen, where cables and labels should not overlap.
 */
export const onScreen = (right: number, down: number, height = 0): Vec3 => [
  Math.SQRT1_2 * right + Math.SQRT2 * down,
  height,
  Math.SQRT2 * down - Math.SQRT1_2 * right,
]

/** Turns what is drawn along x to run along the screen in the isometric view. */
export const FACING_CAMERA: Vec3 = [0, Math.PI / 4, 0]

/** Same place on the ground, at another height. */
export const atHeight = ([x, , z]: Vec3, height: number): Vec3 => [x, height, z]

const mix = (from: number, to: number, t: number) => from * (1 - t) + to * t

/** Point at a fraction of the way between two others, at a given height. */
export const between = (from: Vec3, to: Vec3, t: number, height = 0): Vec3 => [
  mix(from[0], to[0], t),
  height,
  mix(from[2], to[2], t),
]
