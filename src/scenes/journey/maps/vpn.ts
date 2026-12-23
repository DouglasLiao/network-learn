import type { StopId } from "@/content/lessons"
import { atHeight, onScreen } from "@/scenes/shared/isometric"

import type { JourneyMap, MapNode, Shot } from "./types"

const NODES = {
  laptop: { label: "Você, no café", kind: "laptop", position: onScreen(-17.4, 1.8), labelHeight: -1.6 },
  cafe: { label: "Wi-Fi do café", kind: "home-router", position: onScreen(-11, -1.4), labelHeight: 3.4 },
  hopA: { label: "Provedor A", kind: "core-router", position: onScreen(-4.2, 1.6), labelHeight: -1.5 },
  site: { label: "Site público", kind: "server", position: onScreen(-0.6, -5), labelHeight: 3.9, scale: 0.65 },
  hopB: { label: "Provedor B", kind: "core-router", position: onScreen(2.8, -0.8), labelHeight: 3.2 },
  gateway: { label: "Gateway da empresa", kind: "firewall", position: onScreen(9.8, 1.8), labelHeight: 4.1 },
  internal: { label: "Servidor interno", kind: "server", position: onScreen(17, -1), labelHeight: 4.7, scale: 0.95 },
} as const satisfies Record<string, MapNode>

type NodeId = keyof typeof NODES

const base = (id: NodeId, radius: number) => ({ id, center: NODES[id].position, radius, sides: 4 })

/** A café and a company, with the internet between them and a tunnel over it. */
export const VPN_MAP: JourneyMap = {
  theme: { ground: "map-vpn-ground", plate: "map-vpn-plate", cable: "map-vpn-cable", device: "map-vpn-device" },
  core: "nested",
  nodes: NODES,
  links: [
    ["laptop", "cafe"],
    ["cafe", "hopA"],
    ["hopA", "site"],
    ["hopA", "hopB"],
    ["hopB", "gateway"],
    ["gateway", "internal"],
  ],
  plates: [
    base("laptop", 3.2),
    base("cafe", 2.7),
    base("hopA", 2.5),
    base("site", 2.2),
    base("hopB", 2.5),
    base("gateway", 3.4),
    base("internal", 3),
  ],
}

const above = (id: NodeId, height: number) => atHeight(NODES[id].position, height)

/** Height of the tunnel, over the routers. */
const OVER = 1.9
const INSIDE = (["laptop", "cafe", "hopA", "hopB", "gateway"] as const).map((id) => above(id, OVER))
const TUNNEL = { kind: "tunnel", path: INSIDE, color: "layer-link" } as const
const AT_LAPTOP = above("laptop", 3.6)
const AT_INTERNAL = above("internal", 5.2)

export const VPN_SHOTS = {
  "vpn-inicio": {
    target: onScreen(0, -0.4, 1),
    view: { width: 42, height: 19 },
    path: [...INSIDE, above("internal", OVER)],
    packetSize: 1.4,
    focus: ["laptop", "gateway", "internal"],
    effects: [TUNNEL],
  },
  "vpn-aplicacao": {
    target: above("laptop", 1.6),
    view: { width: 15, height: 11 },
    path: [AT_LAPTOP],
    focus: ["laptop", "cafe"],
  },
  "vpn-transporte": {
    target: onScreen(0, -0.6, 2.4),
    view: { width: 42, height: 21 },
    path: [AT_LAPTOP],
    focus: ["laptop", "internal"],
    effects: [TUNNEL, { kind: "stream", from: AT_LAPTOP, middle: onScreen(0, 0, 15), to: AT_INTERNAL }],
  },
  "vpn-rede": {
    target: onScreen(-3, 0.4, 1.2),
    view: { width: 33, height: 16 },
    path: INSIDE,
    packetSize: 1.2,
    focus: ["laptop", "cafe", "hopA", "gateway"],
    effects: [TUNNEL],
  },
  "vpn-seguranca": {
    target: onScreen(-10.6, 0.6, 1.4),
    view: { width: 20, height: 12 },
    path: INSIDE.slice(0, 3),
    packetSize: 1.2,
    focus: ["laptop", "cafe"],
    // Whoever listens to the Wi-Fi gets the waves, but not what is inside.
    effects: [TUNNEL, { kind: "waves", center: above("cafe", 0.3), color: "danger", reach: 5 }],
  },
  "vpn-destino": {
    target: onScreen(13, 0.4, 1.8),
    view: { width: 18, height: 12 },
    path: [above("gateway", 3.4), AT_INTERNAL],
    hop: 0.8,
    focus: ["gateway", "internal"],
    effects: [{ ...TUNNEL, path: INSIDE.slice(-2) }],
  },
} satisfies Partial<Record<StopId, Shot>>
