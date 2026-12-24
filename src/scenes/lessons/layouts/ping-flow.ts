import type { FilterPlace, LanPlace } from "@/constants/ping"
import { onScreen } from "@/scenes/shared/isometric"
import type { DeviceKind, Vec3, View } from "@/scenes/shared/types"

type FlowSpot = {
  kind: DeviceKind
  position: Vec3
  scale: number
  /** Negative heights put the name under the device. */
  labelHeight: number
}

export type FlowLayout<Place extends string> = {
  view: View
  plates: readonly { position: Vec3, size: Vec3 }[]
  spots: Readonly<Record<Place, FlowSpot>>
  roads: readonly (readonly [Place, Place])[]
}

/** Messages on the way: their height, and the share of the trip that a dropped one spends falling. */
export const FLOW = { height: 1.1, size: 0.55, fall: 0.25 }

export const LAN_LAYOUT: FlowLayout<LanPlace> = {
  view: { width: 19.5, height: 11.5 },
  plates: [
    { position: onScreen(-2.9, 0.2, -0.15), size: [13, 0.3, 10.4] },
    { position: onScreen(7, 0.2, -0.15), size: [4.6, 0.3, 10.4] },
  ],
  spots: {
    you: { kind: "laptop", position: onScreen(-7.4, 0.3), scale: 0.8, labelHeight: 2.6 },
    switch: { kind: "switch", position: onScreen(-2.8, 0.3), scale: 0.7, labelHeight: -1.6 },
    phone: { kind: "phone", position: onScreen(-3.4, -2.8), scale: 0.8, labelHeight: 2.7 },
    tv: { kind: "tv", position: onScreen(-0.4, 3), scale: 0.7, labelHeight: -1.2 },
    router: { kind: "home-router", position: onScreen(1.6, -0.6), scale: 0.8, labelHeight: 2.3 },
    shop: { kind: "server", position: onScreen(7, -1.6), scale: 0.5, labelHeight: 2.9 },
    blog: { kind: "server", position: onScreen(7, 2.6), scale: 0.5, labelHeight: 2.9 },
  },
  roads: [
    ["you", "switch"],
    ["switch", "phone"],
    ["switch", "tv"],
    ["switch", "router"],
    ["router", "shop"],
    ["router", "blog"],
  ],
}

export const FILTER_LAYOUT: FlowLayout<FilterPlace> = {
  view: { width: 20.5, height: 11 },
  plates: [
    { position: onScreen(-4.6, 0.2, -0.15), size: [10.6, 0.3, 9] },
    { position: onScreen(6.2, 0.2, -0.15), size: [6.6, 0.3, 9] },
  ],
  spots: {
    outside: { kind: "laptop", position: onScreen(-8, 0.4), scale: 0.75, labelHeight: 2.5 },
    transit: { kind: "core-router", position: onScreen(-4.6, 0.4), scale: 0.8, labelHeight: -1.4 },
    provider: { kind: "core-router", position: onScreen(-1.6, 0.4), scale: 0.8, labelHeight: 1.9 },
    firewall: { kind: "firewall", position: onScreen(1.9, 0.4), scale: 0.75, labelHeight: 3 },
    server: { kind: "server", position: onScreen(6.8, -1.6), scale: 0.6, labelHeight: 3.3 },
    staff: { kind: "laptop", position: onScreen(6.8, 2.6), scale: 0.75, labelHeight: 2.4 },
  },
  roads: [
    ["outside", "transit"],
    ["transit", "provider"],
    ["provider", "firewall"],
    ["firewall", "server"],
    ["firewall", "staff"],
  ],
}
