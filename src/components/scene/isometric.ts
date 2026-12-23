import { Vector3 } from "three";

/** From the point being looked at to the camera, for every isometric view. */
export const ISOMETRIC_OFFSET = new Vector3(1, 0.82, 1).normalize().multiplyScalar(60);
