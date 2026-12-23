import { Vector3 } from "three";

import type { Vec3 } from "./topology";

/** From the point being looked at to the camera, for every isometric view. */
export const ISOMETRIC_OFFSET = new Vector3(1, 0.82, 1).normalize().multiplyScalar(60);

/**
 * Ground position that shows up at (right, down) from the center in the isometric view, for
 * layouts drawn for the screen, where cables and labels should not overlap.
 */
export const onScreen = (right: number, down: number, height = 0): Vec3 => [
  Math.SQRT1_2 * right + Math.SQRT2 * down,
  height,
  Math.SQRT2 * down - Math.SQRT1_2 * right,
];
