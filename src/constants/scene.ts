import type { HeaderId } from "@/content/lessons"
import type { DeviceKind, Vec3 } from "@/scenes/shared/types"

/** Settings of every canvas. */
export const CANVAS_DPR: [min: number, max: number] = [1, 2]
/** Milliseconds given to the browser to bring lost graphics back, before a new canvas takes over. */
export const CONTEXT_RECOVERY_TIME = 1000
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
  /** Bar at the top of small screens. */
  menuHeight: 48,
  /** Pixels at the bottom of small screens, for the arrows between stops. */
  arrowsHeight: 56,
  /** Share of the height above the arrows left for the scene on small screens. */
  mobileSceneShare: 0.46,
  /** The same with the text hidden: only the button that brings it back is left at the bottom. */
  mobileFullShare: 0.86,
  /** How fast the scene takes the area of the text when it is hidden, or gives it back: higher is faster. */
  panelEase: 5,
}
/**
 * Camera of the journey between two stops. It backs away for `hold` seconds, up to `lift` of the way to showing the
 * whole map (0 to 1), and then closes in. The eases say how fast it reacts: higher is faster.
 */
export const FLIGHT = { hold: 0.55, lift: 0.75, liftEase: 4.5, ease: 3.5 }
/** World units between the maps of two journeys, wide enough for a resting screen to show only one. */
export const MAP_SPACING = 90
/**
 * Camera between two journeys: seconds of the trip, and how far it turns, in radians, and backs away on the way, as a
 * share of the view. `swingEase` says how fast the turn reacts.
 */
export const JOURNEY_TRIP = { minTime: 1.9, timePerMap: 0.5, swing: 0.75, swingEase: 9, backAway: 0.45 }
/** Path between two maps. It starts and ends at a share of the spacing. */
export const STONES = { count: 7, start: 0.36, end: 0.64, size: 1.8 }

/** Trip of the packet in the journey: world units per second, and the rest in seconds. */
export const TRIP = { speed: 6, minTime: 1.8, rest: 1.5, fade: 0.3 }

/** Moment, in seconds, that the effects show when the page opens with the map already still. */
export const STILL_TIME = 6.3

/** Unwanted packets, each on a lane this far from the middle of the way. */
export const BLOCKED = { lanes: [1.5, -1.5, 1.8], size: 0.42 }
/** Bits drawn over a cable, and the height of each level. They spell "GET", the first bytes of the request. */
export const SIGNAL_BARS = { bits: "010001110100010101010100", high: 1.1, low: 0.18 }
/** How many packets travel along the arc of a connection, in each direction. */
export const STREAM = { segments: 5, acks: 3 }
/** World units per second of the cubes in a row. */
export const PULSE_SPEED = 4.5
/** A message to everyone, in seconds: from one to the next, and on the way. */
export const BROADCAST = { period: 3.2, travel: 1.7, size: 0.55 }
/** Letters in line and in a pile. Each turn lasts some seconds, and a share of it is spent moving. */
export const MAIL = { waiting: 6, piled: 6, turn: 1.1, step: 0.4, size: 1.5, fallHeight: 2.6 }
/** Bars of a voice: how many, how far apart, and between which heights they move. */
export const EQUALIZER = { bars: 7, gap: 0.3, width: 0.18, low: 0.15, high: 1.5 }
/**
 * Pieces of voice on the way, with the seconds of the trip. One in every `lostEvery` falls at a share of the way,
 * during another share of it.
 */
export const VOICE = { count: 15, period: 4.5, size: 0.6, lostEvery: 5, lostAt: 0.5, fall: 0.16, arc: 4 }
/** Parts of a video on the way: seconds of the trip, and the size of each one, which is its quality. */
export const VIDEO_PARTS = { period: 5, sizes: [1.05, 1.05, 0.75, 0.45, 0.45, 0.75], arc: 1.6 }
/** Parts in store: how many, their size, and the seconds to run down and to fill up again. */
export const VIDEO_RESERVE = { count: 7, size: 0.7, drain: 5, fill: 1.2, low: 2 }

/** Side of the translucent shell drawn around the packet for each header. */
export const HEADER_SHELL_SIZE: Record<HeaderId, number> = { tcp: 0.74, ip: 0.98, eth: 1.22 }

/** Rings that leave an antenna: how many at once, how far they reach and how long each one lasts, in seconds. */
export const RADIO_WAVES = { count: 3, reach: 5, period: 2.4, thickness: 0.05 }

/** Where the stem of a label touches each device: the top, over the center. In world units, before the scale. */
export const DEVICE_TOP: Record<DeviceKind, number> = {
  laptop: 1.9,
  "home-router": 0.5,
  "core-router": 0.82,
  switch: 0.8,
  firewall: 2.8,
  server: 4.2,
  phone: 2.2,
  tv: 2.6,
  "mail-server": 3.1,
}
/** Names of the devices, in pixels: shortest stem, space around each label, and distance to the edge of the screen. */
export const LABEL = { stem: 22, gap: 5, margin: 8 }
/** How fast the stem of a label grows to let the packet or another label through: higher is faster. */
export const LABEL_EASE = 9
/** World units, on the ground, from a device to the packet that counts as being there. */
export const ARRIVAL_DISTANCE = 1.8
/** Half the side of the packet on the ground, in world units, at its usual size. */
export const PACKET_REACH = 0.8
/** How far from a device, in world units, an anchor still belongs to it, and how many frames pass between searches. */
export const DEVICE_SEARCH = { distance: 0.05, frames: 30 }
/** Share of the height of a device from which an anchor is over it. Lower ones are for texts on or below the device. */
export const STANDING_LABEL = 0.8
