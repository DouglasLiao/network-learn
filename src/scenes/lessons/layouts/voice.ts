import type { CallParty, PhonePlace } from "@/constants/voice"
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
