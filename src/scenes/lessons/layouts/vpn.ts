import type { DoorPlace, NamePlace, SpyPlace, TunnelPlace } from "@/constants/vpn"
import { onScreen } from "@/scenes/shared/isometric"
import type { DeviceKind, Vec3, View } from "@/scenes/shared/types"

export type RouteSpot = { kind: DeviceKind, position: Vec3, scale: number, labelHeight: number }

/** Places and the roads between them. The ground is a rectangle that faces the camera. */
export type RouteLayout<Place extends string> = {
  view: View
  ground: readonly [width: number, depth: number]
  spots: Readonly<Record<Place, RouteSpot>>
  roads: readonly (readonly [Place, Place])[]
  /** Places that the tunnel goes through, in order. */
  tunnel: readonly Place[]
}

/** Height of the packets, and of the tunnel around them. */
export const TRAVEL_HEIGHT = 1.5
export const CARGO = { plain: 0.6, sealed: 0.85 }
export const TUNNEL_WIDTH = 1.35

export const TUNNEL_LAYOUT: RouteLayout<TunnelPlace> = {
  view: { width: 20.5, height: 12.5 },
  ground: [19.4, 11],
  spots: {
    you: { kind: "laptop", position: onScreen(-7.8, 1.4), scale: 0.8, labelHeight: -1.3 },
    cafe: { kind: "home-router", position: onScreen(-4, -0.6), scale: 0.9, labelHeight: 2.9 },
    isp: { kind: "core-router", position: onScreen(0.2, 1), scale: 0.9, labelHeight: -1.5 },
    gateway: { kind: "firewall", position: onScreen(3.8, -1.2), scale: 0.7, labelHeight: 3.2 },
    internal: { kind: "server", position: onScreen(7.5, 0.4), scale: 0.6, labelHeight: 3.3 },
    site: { kind: "server", position: onScreen(5.4, 2.7), scale: 0.5, labelHeight: -1 },
  },
  roads: [
    ["you", "cafe"],
    ["cafe", "isp"],
    ["isp", "gateway"],
    ["gateway", "internal"],
    ["isp", "site"],
  ],
  tunnel: ["you", "cafe", "isp", "gateway"],
}

export const SPY_LAYOUT: RouteLayout<SpyPlace> = {
  view: { width: 19, height: 11.5 },
  ground: [18.4, 10],
  spots: {
    you: { kind: "laptop", position: onScreen(-6.8, 1), scale: 0.95, labelHeight: 3.1 },
    eve: { kind: "phone", position: onScreen(-1.8, -0.8), scale: 1.1, labelHeight: 3.4 },
    gateway: { kind: "firewall", position: onScreen(3, 0.8), scale: 0.8, labelHeight: -1.8 },
    internal: { kind: "server", position: onScreen(6.6, -0.8), scale: 0.7, labelHeight: 3.7 },
  },
  roads: [
    ["you", "eve"],
    ["eve", "gateway"],
    ["gateway", "internal"],
  ],
  tunnel: ["you", "eve", "gateway"],
}

/** The tunnel goes over the café, which is where the names leak when they stay out of it. */
export const NAMES_LAYOUT: RouteLayout<NamePlace> = {
  view: { width: 21, height: 13 },
  ground: [20, 14],
  spots: {
    you: { kind: "laptop", position: onScreen(-8, 0.4), scale: 0.8, labelHeight: -1.3 },
    cafe: { kind: "home-router", position: onScreen(-3, 2.2), scale: 0.9, labelHeight: 2.6 },
    gateway: { kind: "firewall", position: onScreen(-1, -1.6), scale: 0.7, labelHeight: 3.2 },
    office: { kind: "server", position: onScreen(3.4, -2.6), scale: 0.45, labelHeight: 3 },
    public: { kind: "server", position: onScreen(1.8, 2.8), scale: 0.45, labelHeight: -1 },
    internal: { kind: "server", position: onScreen(7.8, -1), scale: 0.6, labelHeight: 3.4 },
    site: { kind: "server", position: onScreen(7, 2.2), scale: 0.5, labelHeight: -1.2 },
  },
  roads: [
    ["you", "cafe"],
    ["you", "gateway"],
    ["cafe", "public"],
    ["cafe", "site"],
    ["gateway", "office"],
    ["gateway", "internal"],
    ["gateway", "site"],
    ["office", "public"],
  ],
  tunnel: ["you", "gateway"],
}

/* ---- One TCP inside another ---- */

export const STACK_VIEW: View = { width: 20, height: 11.5 }
export const STACK_GROUND = [19, 0.3, 10] as const
export const STACK_SPOTS = {
  you: { position: onScreen(-7.6, 0), scale: 0.95, labelHeight: -1.4 },
  gateway: { position: onScreen(4.6, 0), scale: 0.8, labelHeight: 3.4 },
}
/** Way of the packets, from the company to the computer, and where a lost one falls, as a share of it. */
export const STACK_WAY = { from: onScreen(3.9, 0, 1.4), to: onScreen(-5.4, 0, 1.4), lostAt: 0.5, size: 0.34, width: 1.5 }
/** Distance between the lanes of the downloads. Over TCP there is only one. */
export const LANE_GAP = 0.36
/** Where packets wait: in rows, then up, then to the front. */
type Heap = { corner: Vec3, perRow: number, rows: number, gap: number }
export const LINE_HEAP: Heap = { corner: onScreen(6, 0.5, 0.25), perRow: 6, rows: 7, gap: 0.42 }
export const HELD_HEAP: Heap = { corner: onScreen(-5.6, 1.9, 0.25), perRow: 6, rows: 4, gap: 0.42 }
export const HEAP_LABELS = { line: onScreen(7, 1.5), held: onScreen(-4.4, 2.9, 0) }

/* ---- At the door of the company ---- */

export const DOOR_VIEW: View = { width: 18.5, height: 11.5 }
export const DOOR_GROUND = [17.8, 0.3, 9.5] as const
export const DOOR_SPOTS: Record<DoorPlace, { position: Vec3, labelHeight: number }> = {
  tunnel: { position: onScreen(-7, 0), labelHeight: 3.2 },
  gateway: { position: onScreen(-1.4, 0), labelHeight: 3.7 },
  colleague: { position: onScreen(3, 1.9), labelHeight: -0.9 },
  internal: { position: onScreen(7, 0), labelHeight: 4 },
}
/** Stops of the packet: closed before the wall, open right after it, delivered or refused. */
export const DOOR_STOPS = {
  start: onScreen(-8.6, 0, 1.4),
  waiting: onScreen(-3.6, 0, 1.4),
  open: onScreen(1, 0, 1.4),
  delivered: onScreen(5.8, 0, 1.4),
  refused: 0.1,
}
export const DOOR_CARGO = { packet: 0.75, wrapping: 1.3, tunnelWidth: 1.7 }
