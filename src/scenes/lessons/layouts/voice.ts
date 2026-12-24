import type { CallParty, PathPlace, PhonePlace } from "@/constants/voice"
import { onScreen } from "@/scenes/shared/isometric"
import type { Vec3, View } from "@/scenes/shared/types"

/* ---- Making it ring ---- */

export const CALL_VIEW: View = { width: 17, height: 12 }
export const CALL_SPOTS: Record<Exclude<CallParty, "beto"> | PhonePlace, { position: Vec3, labelHeight: number }> = {
  ana: { position: onScreen(-6, 1), labelHeight: 3.2 },
  sip: { position: onScreen(-0.8, -2.6), labelHeight: 3.6 },
  home: { position: onScreen(5.2, -2.1), labelHeight: 3.2 },
  work: { position: onScreen(4.4, 1.8), labelHeight: 3.2 },
}
export const SERVER_SCALE = 0.7
/** Height of the name of a place where the phone is not. */
export const EMPTY_LABEL_HEIGHT = 0.1
/** Height of the messages, and of the voice, which keeps under them. */
export const CALL_HEIGHTS = { message: 2.2, voice: 1.2 }
export const TALK = { count: 8, size: 0.32, speed: 0.3, apart: 0.35 }

/* ---- Keeping the voice flowing ---- */

export const VOICE_VIEW: View = { width: 17, height: 11 }
export const SPEAKER: Vec3 = onScreen(-6.4, 0)
export const LISTENER: Vec3 = onScreen(6.6, 0)
/** Way of the packets, and where a lost one falls, as a share of it. */
export const TRIP = { from: onScreen(-5, 0.3, 1.4), to: onScreen(1, 0.3, 1.4), lostAt: 0.55, size: 0.5 }
/** Where packets wait for their turn, in rows. */
export const SHELF = { corner: onScreen(1.4, 0.9, 0.3), perRow: 5, right: 0.62, up: 0.62, size: 0.5 }
export const SHELF_TRAY = { center: onScreen(2.64, 0.9, 0.05), size: [3.4, 0.1, 0.9] as const }

/* ---- One way out for everybody ---- */

export const QUEUE_VIEW: View = { width: 19, height: 11.5 }
export const QUEUE_GROUND = [18.6, 9.6] as const
const EXIT = onScreen(2.2, 0)
export const QUEUE_SPOTS = {
  ana: { position: onScreen(-7.6, -1.5), labelHeight: 2.9 },
  download: { position: onScreen(-7.6, 1.7), labelHeight: 1.2 },
  exit: { position: EXIT, labelHeight: -1.6 },
  beto: { position: onScreen(7.7, 0), labelHeight: -1 },
} as const satisfies Record<string, { position: Vec3, labelHeight: number }>
export const QUEUE_SCALE = 0.62
/** Lines before the exit, from the head to the tail. Each one has rows, one over the other. */
export const LINE = { perRow: 10, apart: 0.42, up: 0.42, base: 0.35 }
/** Head of each line, on the ground. */
export const LINE_HEADS = { single: onScreen(0.4, 0), voice: onScreen(0.4, -1.1), data: onScreen(0.4, 1.1) }
export const LINE_LABELS = { single: onScreen(-1.6, 0.95), voice: onScreen(-1.6, -1.1, 2.9), data: onScreen(-1.6, 2.05) }
export const LINE_TRAY = { length: 4.5, height: 0.12, depth: 0.7 }
export const QUEUE_CUBES = { mine: 0.4, others: 0.3, download: 0.36, height: 1.1 }

/* ---- Getting in, and who listens ---- */

export const PATH_VIEW: View = { width: 19.5, height: 11.5 }
export const PATH_GROUND = [19, 9.8] as const
export const PATH_SPOTS: Record<PathPlace, { position: Vec3, labelHeight: number }> = {
  ana: { position: onScreen(-7.8, 0.9), labelHeight: 3.1 },
  routerA: { position: onScreen(-4, 0.5), labelHeight: -1.1 },
  server: { position: onScreen(0, -1.9), labelHeight: 3.7 },
  routerB: { position: onScreen(4, 0.5), labelHeight: -1.1 },
  beto: { position: onScreen(7.8, 0.9), labelHeight: 3.1 },
}
export const PATH_ROADS: readonly (readonly [PathPlace, PathPlace])[] = [
  ["ana", "routerA"],
  ["routerA", "routerB"],
  ["routerB", "beto"],
]
/** Whoever listens sits by the cable between the two routers. */
export const LISTENING = { position: onScreen(0, 2), labelHeight: -0.9, tap: onScreen(0, 0.5) }
export const PATH_HEIGHT = 1.2
export const PATH_CUBE = 0.55
/** Gate on the side of each router that faces the internet. */
export const GATES = { ana: onScreen(-2.4, 0.5), beto: onScreen(2.4, 0.5) }
export const GATE_SIZE = [0.18, 1.5, 1.7] as const
/** Side of the cube of the smallest packet and of the biggest one. */
export const TAP_CUBE = { small: 0.18, big: 0.56, copy: 0.8 }

/* ---- A wait that adjusts itself ---- */

export const TALK_VIEW: View = { width: 18.5, height: 10.5 }
export const TALK_GROUND = [18, 8.4] as const
/** Where the sound reaches the ear. The belt comes from the left, and each unit of it is so many milliseconds. */
export const EAR = { right: 5, perUnit: 42, length: 12.4 }
export const BELT = { height: 0.55, thickness: 0.2, depth: 1.1, cube: 0.36, slot: 0.12, drop: 2.6, dropTime: 90 }
export const EAR_PHONE = onScreen(6.8, 0)
/** Gate over the belt, where the piece spoken now is. Its distance from the ear is the wait. */
export const WAIT_MARK = { height: 1.9, depth: 1.5, thickness: 0.14, labelHeight: 2.4 }
