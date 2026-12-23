import type { StopId } from "@/content/lessons"
import { atHeight, onScreen } from "@/scenes/shared/isometric"

import type { JourneyMap, MapNode, Shot } from "./types"

const NODES = {
  origin: { label: "Servidor de origem", kind: "server", position: onScreen(-17.4, -1.6), labelHeight: 5, scale: 1.05 },
  hopA: { label: "Provedor A", kind: "core-router", position: onScreen(-10, 1.6), labelHeight: 2.2 },
  north: { label: "Cópia em outro país", kind: "server", position: onScreen(-5.6, -5), labelHeight: 3.9, scale: 0.65 },
  hopB: { label: "Provedor B", kind: "core-router", position: onScreen(-1.4, 0.4), labelHeight: 2.2 },
  near: { label: "Cópia na sua cidade", kind: "server", position: onScreen(5.6, 3.6), labelHeight: 4, scale: 0.75 },
  home: { label: "Roteador de casa", kind: "home-router", position: onScreen(10.4, -0.8), labelHeight: 2.6 },
  tv: { label: "Sua TV", kind: "tv", position: onScreen(17.2, 1.8), labelHeight: -1.5, scale: 1.2 },
} as const satisfies Record<string, MapNode>

type NodeId = keyof typeof NODES

const base = (id: NodeId, radius: number) => ({ id, center: NODES[id].position, radius, sides: 8 })

/** One original far away and its copies, one of which is always close to who watches. */
export const VIDEO_MAP: JourneyMap = {
  theme: { ground: "map-video-ground", plate: "map-video-plate", cable: "map-video-cable", device: "map-video-device" },
  core: "screen",
  nodes: NODES,
  links: [
    ["origin", "hopA"],
    ["hopA", "north"],
    ["hopA", "hopB"],
    ["hopB", "near"],
    ["hopB", "home"],
    ["home", "tv"],
  ],
  plates: [
    base("origin", 3),
    base("hopA", 2.2),
    base("north", 2),
    base("hopB", 2.2),
    base("near", 2.3),
    base("home", 2.3),
    base("tv", 3.3),
  ],
}

const above = (id: NodeId, height: number) => atHeight(NODES[id].position, height)

const AT_ORIGIN = above("origin", 5.6)
const AT_NEAR = above("near", 4.4)
const AT_TV = above("tv", 4.4)
const [TV_X, , TV_Z] = NODES.tv.position
/** Where parts wait in front of the television. */
const inFrontOfTv = (right: number) => {
  const [dx, , dz] = onScreen(right, 3)
  return atHeight([TV_X + dx, 0, TV_Z + dz], 0.3)
}

export const VIDEO_SHOTS = {
  "video-inicio": {
    target: onScreen(0, 0, 1),
    view: { width: 42, height: 19 },
    path: [AT_NEAR, above("hopB", 2.6), above("home", 2.8), AT_TV],
    hop: 1,
    packetSize: 1.7,
    focus: ["origin", "near", "tv"],
  },
  "video-aplicacao": {
    target: onScreen(11.2, 1.6, 1.8),
    view: { width: 22, height: 13 },
    // The request goes, and the parts come.
    path: [AT_TV, AT_NEAR],
    hop: 1,
    focus: ["near", "tv"],
    effects: [{ kind: "parts", from: above("near", 3), to: above("tv", 3) }],
  },
  "video-transporte": {
    target: onScreen(11.2, 0, 2.6),
    view: { width: 24, height: 15 },
    path: [AT_NEAR],
    focus: ["near", "tv"],
    effects: [{ kind: "stream", from: AT_NEAR, middle: onScreen(11.2, 0, 10), to: AT_TV }],
  },
  "video-rede": {
    target: onScreen(-5, -0.4, 1.4),
    view: { width: 31, height: 17 },
    path: [AT_ORIGIN],
    focus: ["origin", "north", "near"],
    effects: [{ kind: "broadcast", from: AT_ORIGIN, to: [above("north", 3.4), AT_NEAR] }],
  },
  "video-seguranca": {
    target: onScreen(9, 1, 1.6),
    view: { width: 24, height: 14 },
    path: [AT_NEAR, above("hopB", 2.6), above("home", 2.8), AT_TV],
    hop: 0.8,
    packetSize: 1.3,
    focus: ["hopB", "home"],
  },
  "video-destino": {
    target: onScreen(16.6, 2.2, 1.6),
    view: { width: 14, height: 11 },
    path: [above("home", 2.8), AT_TV],
    hop: 0.6,
    focus: ["tv"],
    effects: [{ kind: "reserve", from: inFrontOfTv(-3.4), to: inFrontOfTv(2.6) }],
  },
} satisfies Partial<Record<StopId, Shot>>
