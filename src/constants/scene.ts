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
export const MAX_CUBES = 640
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
/**
 * Camera of the journey between two stops. It backs away for `hold` seconds, up to `lift` of the way to showing the
 * whole map (0 to 1), and then closes in. The eases say how fast it reacts: higher is faster.
 */
export const FLIGHT = { hold: 0.55, lift: 0.75, liftEase: 4.5, ease: 3.5 }
/** Trip of the packet in the journey: world units per second, and the rest in seconds. */
export const TRIP = { speed: 6, minTime: 1.8, rest: 1.5, fade: 0.3 }

/** Side of the translucent shell drawn around the packet for each header. */
export const HEADER_SHELL_SIZE: Record<HeaderId, number> = { tcp: 0.74, ip: 0.98, eth: 1.22 }

/** Rings that leave an antenna: how many at once, how far they reach and how long each one lasts, in seconds. */
export const RADIO_WAVES = { count: 3, reach: 5, period: 2.4, thickness: 0.05 }
