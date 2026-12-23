import { Vector3 } from "three"

import { CAMERA_DISTANCE, ISOMETRIC_DIRECTION } from "@/constants/scene"

/** From the point being looked at to the camera, for every isometric view. */
export const ISOMETRIC_OFFSET = new Vector3(...ISOMETRIC_DIRECTION).normalize().multiplyScalar(CAMERA_DISTANCE)
