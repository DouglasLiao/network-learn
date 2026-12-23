import type { StopId } from "@/content/lessons"
import { atHeight, onScreen } from "@/scenes/shared/isometric"

import type { JourneyMap, MapNode, Shot } from "./types"

const NODES = {
  laptop: { label: "Seu computador", kind: "laptop", position: [-5.6, 0, 2.6], labelHeight: -1.2 },
  router: { label: "Roteador de casa", kind: "home-router", position: [-0.4, 0, -4], labelHeight: 2.7 },
  phone: { label: "Celular", kind: "phone", position: [2.4, 0, 3.4], labelHeight: -1 },
  tv: { label: "TV", kind: "tv", position: [6.3, 0, -3.8], labelHeight: 3.2 },
  eve: { label: "Eva, do lado de fora", kind: "laptop", position: onScreen(-14, 4.2), labelHeight: -1.4 },
  provider: { label: "Provedor", kind: "core-router", position: onScreen(14, -3.4), labelHeight: 1.7 },
  internet: { label: "Internet", kind: "server", position: onScreen(19.4, 0.4), labelHeight: 5 },
} as const satisfies Record<string, MapNode>

/** A house without a roof, the street where anyone may listen, and the way out. */
export const WIFI_MAP: JourneyMap = {
  theme: { ground: "map-wifi-ground", plate: "map-wifi-plate", cable: "map-wifi-cable", device: "map-wifi-device" },
  core: "crystal",
  nodes: NODES,
  // Nothing inside the house has a cable: that is the point.
  links: [
    ["router", "provider"],
    ["provider", "internet"],
  ],
  plates: [
    { id: "casa", center: [0, 0, 0], size: [18.6, 12.6] },
    { id: "rua", center: NODES.eve.position, size: [5, 4.4] },
    { id: "provedor", center: NODES.provider.position, size: [4.4, 4.4] },
    { id: "internet", center: NODES.internet.position, size: [4.4, 4.4] },
  ],
  // The two in the back are tall. The ones in the front would hide the rooms.
  walls: [
    { id: "fundo", center: [0, 1.2, -6.15], size: [18.6, 2.4, 0.3] },
    { id: "lateral", center: [-9.15, 1.2, 0], size: [0.3, 2.4, 12.6] },
    { id: "sala", center: [3, 0.6, -3.3], size: [0.25, 1.2, 5.4] },
    { id: "escritorio", center: [-6, 0.6, -1], size: [6, 1.2, 0.25] },
  ],
}

const above = (id: keyof typeof NODES, height: number) => atHeight(NODES[id].position, height)

const AT_LAPTOP = above("laptop", 3.2)
const AT_ROUTER = above("router", 2.9)
/** Height of the antennas of the router. */
const ANTENNAS = 1.6
const RADIO = { kind: "waves", center: above("router", ANTENNAS), color: "layer-physical", reach: 6 } as const

/** Question and answer over the air. */
const TALK = { path: [AT_LAPTOP, AT_ROUTER, AT_LAPTOP], hop: 0.5 }

export const WIFI_SHOTS = {
  "wifi-inicio": {
    ...TALK,
    target: onScreen(2.4, -0.4, 1),
    view: { width: 42, height: 18 },
    packetSize: 1.6,
    focus: ["laptop", "router"],
    effects: [{ ...RADIO, reach: 9 }],
  },
  "wifi-fisica": {
    target: onScreen(-3.4, 0.4, 0.8),
    view: { width: 28, height: 15 },
    path: [AT_LAPTOP],
    focus: ["router", "eve"],
    effects: [{ ...RADIO, reach: 17 }],
  },
  "wifi-enlace": {
    ...TALK,
    target: [-3, 1.2, -0.6],
    view: { width: 13, height: 10 },
    focus: ["laptop", "router"],
    effects: [RADIO],
  },
  "wifi-seguranca": {
    ...TALK,
    target: onScreen(-5.4, 1.2, 0.8),
    view: { width: 25, height: 14 },
    focus: ["laptop", "router", "eve"],
    effects: [
      RADIO,
      { kind: "pulses", from: AT_ROUTER, to: above("eve", 2.2), color: "danger", count: 4, size: 0.5 },
    ],
  },
  "wifi-rede": {
    target: [0, 0.6, 0],
    view: { width: 21, height: 13 },
    path: [AT_LAPTOP],
    focus: ["laptop", "router", "phone", "tv"],
    effects: [
      { kind: "waves", center: above("laptop", 1.4), color: "packet", reach: 13 },
      { kind: "broadcast", from: AT_LAPTOP, to: [AT_ROUTER, above("phone", 2.8), above("tv", 3)] },
    ],
  },
  "wifi-destino": {
    target: onScreen(6.6, -0.4, 1),
    view: { width: 34, height: 16 },
    path: [AT_LAPTOP, AT_ROUTER, above("provider", 2.4), above("internet", 5.6)],
    hop: 0.8,
    packetSize: 1.5,
    focus: ["laptop", "router", "provider", "internet"],
    effects: [RADIO],
  },
} satisfies Partial<Record<StopId, Shot>>
