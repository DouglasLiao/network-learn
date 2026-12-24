import type { ExchangerId, IdentityPlace, MailboxPlace, MailPlace, RelayPlace, RoutePlace } from "@/constants/email"
import { atHeight, onScreen } from "@/scenes/shared/isometric"
import type { DeviceKind, Vec3, View } from "@/scenes/shared/types"

type Spot = { kind: DeviceKind | "tray", position: Vec3, scale: number, labelHeight: number }

export type PostLayout<Place extends string> = {
  view: View
  plate: Vec3
  spots: Readonly<Record<Place, Spot>>
  roads: readonly (readonly [Place, Place])[]
  /** Where the name of each place is written. */
  anchors: Readonly<Record<string, Vec3>>
}

const layout = <Place extends string>(shape: Omit<PostLayout<Place>, "anchors">): PostLayout<Place> => ({
  ...shape,
  anchors: Object.fromEntries(
    Object.entries<Spot>(shape.spots).map(([id, { position, labelHeight }]) => [id, atHeight(position, labelHeight)]),
  ),
})

/** Way of a letter over the roofs. */
export const LETTER = { height: 4.7, hop: 0.9, size: 1.5 }
/** Way of a packet over the routers. One that is thrown away falls during the last part of the trip. */
export const PACKET = { height: 1.3, hop: 0, size: 0.55, fallsAt: 0.7, fall: 6 }
/** Letters at rest in front of their place: where the first one lies, and how much higher the next one is. */
export const PILE = { offset: onScreen(0.4, 1.5), base: 0.12, gap: 0.24, size: 1.5, most: 8 }
/** Where the letters that were checked end up. */
export const TRAY: Vec3 = [2.6, 0.2, 1.8]

/* ---- Queue and SMTP ---- */

export const MAIL_LAYOUT = layout<MailPlace>({
  view: { width: 18, height: 12 },
  plate: [18, 0.3, 10],
  spots: {
    ana: { kind: "laptop", position: onScreen(-6.6, 1), scale: 0.95, labelHeight: 2.5 },
    outbox: { kind: "mail-server", position: onScreen(-1.4, 0.4), scale: 1, labelHeight: 3.7 },
    dns: { kind: "server", position: onScreen(2.2, -2.9), scale: 0.5, labelHeight: 2.8 },
    inbox: { kind: "mail-server", position: onScreen(5.6, 0.6), scale: 1, labelHeight: 3.7 },
  },
  roads: [
    ["ana", "outbox"],
    ["outbox", "dns"],
    ["outbox", "inbox"],
  ],
})

/* ---- Two connections ---- */

export const RELAY_LAYOUT = layout<RelayPlace>({
  view: { width: 20, height: 11 },
  plate: [20, 0.3, 8],
  spots: {
    ana: { kind: "laptop", position: onScreen(-7, 0), scale: 0.95, labelHeight: 2.5 },
    outbox: { kind: "mail-server", position: onScreen(-0.4, 0), scale: 1, labelHeight: 3.7 },
    inbox: { kind: "mail-server", position: onScreen(6.2, 0), scale: 1, labelHeight: 3.7 },
  },
  roads: [
    ["ana", "outbox"],
    ["outbox", "inbox"],
  ],
})
/** Shares of the way where an open connection starts and ends, and where the two halves of a broken one do. */
export const CONNECTION = { height: 0.9, width: 0.9, passage: [0.24, 0.76], ends: [0.4, 0.6], thickness: 0.3 } as const

/* ---- Name, address and way ---- */

const EXCHANGER_SPOTS: Record<ExchangerId, Spot> = {
  backup: { kind: "mail-server", position: onScreen(0.8, 3.2), scale: 0.75, labelHeight: 3.2 },
  main: { kind: "mail-server", position: onScreen(8, -2.2), scale: 0.75, labelHeight: 3.2 },
  site: { kind: "server", position: onScreen(8, 2.4), scale: 0.6, labelHeight: 3.2 },
}
export const ROUTE_LAYOUT = layout<RoutePlace>({
  view: { width: 22, height: 13 },
  plate: [21, 0.3, 12],
  spots: {
    outbox: { kind: "mail-server", position: onScreen(-7.1, 0), scale: 0.9, labelHeight: 3.6 },
    dns: { kind: "server", position: onScreen(-3.6, -3), scale: 0.5, labelHeight: 2.8 },
    near: { kind: "core-router", position: onScreen(-1.6, 0), scale: 0.9, labelHeight: 1.9 },
    far: { kind: "core-router", position: onScreen(3.8, -0.4), scale: 0.9, labelHeight: 1.9 },
    ...EXCHANGER_SPOTS,
  },
  roads: [
    ["outbox", "dns"],
    ["outbox", "near"],
    ["near", "backup"],
    ["far", "main"],
    ["far", "site"],
  ],
})

/* ---- Who wrote it ---- */

export const IDENTITY_LAYOUT = layout<IdentityPlace>({
  view: { width: 20, height: 13 },
  plate: [20, 0.3, 12],
  spots: {
    ana: { kind: "mail-server", position: onScreen(-7.4, -1.7), scale: 0.8, labelHeight: 3.3 },
    eva: { kind: "laptop", position: onScreen(-4, 2.3), scale: 0.9, labelHeight: 2.4 },
    forwarder: { kind: "mail-server", position: onScreen(-2.4, -2.4), scale: 0.6, labelHeight: 2.7 },
    dns: { kind: "server", position: onScreen(4.6, -3.2), scale: 0.5, labelHeight: 2.8 },
    gate: { kind: "mail-server", position: onScreen(1.6, 0.6), scale: 1, labelHeight: 3.7 },
    inbox: { kind: "tray", position: onScreen(7.4, -0.8), scale: 1, labelHeight: 1.9 },
    spam: { kind: "tray", position: onScreen(7.4, 2), scale: 1, labelHeight: 1.9 },
  },
  roads: [
    ["ana", "gate"],
    ["ana", "forwarder"],
    ["forwarder", "gate"],
    ["eva", "gate"],
    ["gate", "dns"],
    ["gate", "inbox"],
    ["gate", "spam"],
  ],
})

/* ---- Two screens ---- */

export const MAILBOX_LAYOUT = layout<MailboxPlace>({
  view: { width: 18, height: 11 },
  plate: [18, 0.3, 8],
  spots: {
    phone: { kind: "phone", position: onScreen(-6.2, 0), scale: 1.1, labelHeight: 3.4 },
    server: { kind: "mail-server", position: onScreen(-0.2, 0), scale: 1, labelHeight: 3.7 },
    laptop: { kind: "laptop", position: onScreen(6, 0), scale: 1, labelHeight: 2.6 },
  },
  roads: [
    ["phone", "server"],
    ["server", "laptop"],
  ],
})
