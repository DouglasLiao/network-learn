import type { HeaderId } from "@/content/lessons"
import type { Vec3 } from "@/scenes/shared/types"

/** Settings of every canvas. */
export const CANVAS_DPR: [min: number, max: number] = [1, 2]
export const CAMERA_RANGE = { near: 0.1, far: 200 }
/** From the point being looked at to the camera, in the isometric view. */
export const ISOMETRIC_DIRECTION: Vec3 = [1, 0.82, 1]
export const CAMERA_DISTANCE = 60

/** Free camera of the lessons. */
export const CAMERA_TARGET: Vec3 = [0, 0.8, 0]
export const ZOOM_RANGE = { min: 8, max: 160 }
export const ROTATION_STEP = Math.PI / 8
export const ZOOM_STEP = 1.25

/** Outline of the devices, in pixels. */
export const OUTLINE_WIDTH = 1.3
/** Half the side of the area that casts shadows. */
export const SHADOW_AREA = 26

/** Most moving cubes drawn at once in a lesson. */
export const MAX_CUBES = 256
/** Three.js cannot invert a matrix with zero scale, so what is hidden keeps this size. */
export const HIDDEN_SCALE = 0.001

/** World units per second lost by a dropped packet. */
export const FALL_SPEED = 2.5

/** Screen area covered by the text of the journey; matches the `lg` layout in the page. */
export const JOURNEY_LAYOUT = {
  desktopMinWidth: 1024,
  panelWidth: 500,
  railWidth: 150,
  /** Share of the height left for the scene on small screens. */
  mobileSceneShare: 0.46,
}
/** Position inside a stop shown with reduced motion: the packet arrived and the camera has not left. */
export const STILL_FRAME = 0.66

/** Side of the translucent shell drawn around the packet for each header. */
export const HEADER_SHELL_SIZE: Record<HeaderId, number> = { tcp: 0.74, ip: 0.98, eth: 1.22 }
