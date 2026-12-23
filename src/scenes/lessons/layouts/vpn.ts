import type { SpyPlace, TunnelPlace } from "@/constants/vpn"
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
