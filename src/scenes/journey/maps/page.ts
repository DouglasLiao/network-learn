import type { StopId } from "@/content/lessons"
import { atHeight } from "@/scenes/shared/isometric"
import type { Vec3 } from "@/scenes/shared/types"

import type { JourneyMap, MapNode, Shot } from "./types"

const NODES = {
  host: { label: "Seu computador", kind: "laptop", position: [-12, 0, 9], labelHeight: -1.6 },
  home: { label: "Roteador de casa", kind: "home-router", position: [-7, 0, 9], labelHeight: 2.1 },
  ispA: { label: "Provedor A", kind: "core-router", position: [-6.5, 0, 1.5], labelHeight: 1.6 },
  ispB: { label: "Provedor B", kind: "core-router", position: [-1.5, 0, 3.5], labelHeight: 1.6 },
  ispC: { label: "Provedor C", kind: "core-router", position: [-3.5, 0, -2.7], labelHeight: 1.6 },
  border: { label: "Roteador de borda", kind: "core-router", position: [5, 0, -2], labelHeight: 1.6 },
  switch: { label: "Switch", kind: "switch", position: [5, 0, -7], labelHeight: 1.5 },
  firewall: { label: "Firewall", kind: "firewall", position: [14, 0, -7], labelHeight: 3.7 },
  server: { label: "Servidor", kind: "server", position: [19, 0, -7], labelHeight: 5 },
} as const satisfies Record<string, MapNode>

/** From a home to a data center, across the providers. */
export const PAGE_MAP: JourneyMap = {
  theme: { ground: "night", plate: "scene-plate", cable: "scene-cable" },
  core: "cube",
  nodes: NODES,
  links: [
    ["host", "home"],
    ["home", "ispA"],
    ["ispA", "ispB"],
    ["ispA", "ispC"],
    ["ispB", "border"],
    ["ispC", "border"],
    ["border", "switch"],
    ["switch", "firewall"],
    ["firewall", "server"],
  ],
  // Devices are grouped by who runs that part of the network.
  plates: [
    { id: "casa", center: [-9.5, 0, 9], size: [9.5, 6] },
    { id: "provedores", center: [-3.2, 0, 0.8], size: [10, 9] },
    { id: "datacenter", center: [12.25, 0, -4.5], size: [18.5, 10] },
  ],
}

const above = (id: keyof typeof NODES, height: number) => atHeight(NODES[id].position, height)

const AT_HOST = above("host", 3.4)
const AT_BORDER = above("border", 2.5)
const AT_SWITCH = above("switch", 2.3)
const AT_SERVER = above("server", 5.9)
const BEFORE_FIREWALL: Vec3 = [11, 0.95, -7]
const AFTER_FIREWALL: Vec3 = [16.4, 0.95, -7]
/** Middle of the packet when it slides over the cables. */
const ON_THE_CABLE = 0.75

/** From the first lesson on, each path starts where the previous one ends. */
export const PAGE_SHOTS = {
  inicio: {
    target: [1.2, 1, -1.2],
    view: { width: 41, height: 18 },
    path: [
      ...(["host", "home", "ispA", "ispB", "border", "switch", "firewall"] as const).map((id) => above(id, ON_THE_CABLE)),
      atHeight(AFTER_FIREWALL, ON_THE_CABLE),
      AT_SERVER,
    ],
    packetSize: 1.5,
    focus: ["host", "server"],
  },
  aplicacao: {
    target: [-12, 1.5, 9],
    view: { width: 9, height: 8 },
    path: [AT_HOST],
    focus: ["host"],
  },
  transporte: {
    target: [1.2, 3, -1.2],
    view: { width: 41, height: 20 },
    path: [AT_HOST],
    focus: ["host", "server"],
    effects: [{ kind: "stream", from: AT_HOST, middle: [2.5, 14, 1], to: above("server", 5.2) }],
  },
  rede: {
    target: [-2.5, 0.5, 2.5],
    view: { width: 21, height: 16 },
    path: [AT_HOST, above("home", 2.9), above("ispA", 2.5), above("ispB", 2.5), AT_BORDER],
    // Higher than this, the packet would seem to go through provider C, which is behind the last stretch.
    hop: 0.6,
    focus: ["home", "ispA", "ispB", "ispC", "border"],
  },
  enlace: {
    target: [5, 0.8, -6],
    view: { width: 11, height: 9 },
    path: [AT_BORDER, AT_SWITCH],
    hop: 0.6,
    focus: ["switch"],
  },
  fisica: {
    target: [9.2, 0.6, -7],
    view: { width: 7, height: 6 },
    path: [AT_SWITCH, [7.4, 0.95, -7], BEFORE_FIREWALL],
    focus: [],
    effects: [{ kind: "signal", from: [6.9, 0, -7], to: [11.3, 0, -7] }],
  },
  seguranca: {
    target: [14, 1.4, -7],
    view: { width: 11, height: 9 },
    path: [BEFORE_FIREWALL, AFTER_FIREWALL],
    focus: ["firewall"],
    effects: [{ kind: "blocked", from: [9, 0, -7], to: [13.3, 0, -7] }],
  },
  destino: {
    target: [18.6, 2.8, -7],
    view: { width: 10, height: 10 },
    path: [AFTER_FIREWALL, [16.4, 5.6, -7], AT_SERVER],
    focus: ["server"],
  },
} satisfies Partial<Record<StopId, Shot>>
