import type { MailPlace } from "@/constants/email"
import { onScreen } from "@/scenes/shared/isometric"
import type { DeviceKind, Vec3, View } from "@/scenes/shared/types"

export const VIEW: View = { width: 18, height: 12 }

export type MailSpot = { kind: DeviceKind, position: Vec3, scale: number, labelHeight: number }

export const SPOTS: Record<MailPlace, MailSpot> = {
  ana: { kind: "laptop", position: onScreen(-6.6, 1), scale: 0.95, labelHeight: 2.5 },
  outbox: { kind: "mail-server", position: onScreen(-1.4, 0.4), scale: 1, labelHeight: 3.7 },
  dns: { kind: "server", position: onScreen(2.2, -2.9), scale: 0.5, labelHeight: 2.8 },
  inbox: { kind: "mail-server", position: onScreen(5.6, 0.6), scale: 1, labelHeight: 3.7 },
}

export const ROADS: readonly (readonly [MailPlace, MailPlace])[] = [
  ["ana", "outbox"],
  ["outbox", "dns"],
  ["outbox", "inbox"],
]

/** Way of a letter over the roofs. */
export const LETTER = { height: 4.7, hop: 0.9, size: 1.5 }
/** Letters at rest in front of their place: where the first one lies, and how much higher the next one is. */
export const PILE = { offset: onScreen(0.4, 1.5), base: 0.12, gap: 0.24, size: 1.5, most: 8 }
