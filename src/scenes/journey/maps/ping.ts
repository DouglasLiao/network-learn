import type { StopId } from "@/content/lessons"
import { atHeight, between, onScreen } from "@/scenes/shared/isometric"
import type { Vec3 } from "@/scenes/shared/types"

import type { JourneyMap, MapNode, Shot } from "./types"

/** The last three stand on a line along x, which is how the firewall lets packets through. */
const NODES = {
  host: { label: "Seu computador", kind: "laptop", position: onScreen(-17.5, 3), labelHeight: -1.6 },
  home: { label: "Roteador de casa", kind: "home-router", position: onScreen(-12, -0.6), labelHeight: 2.1 },
  hopA: { label: "Provedor", kind: "core-router", position: onScreen(-6.4, 2.6), labelHeight: 2.2 },
  hopB: { label: "Trânsito", kind: "core-router", position: onScreen(-0.8, -1), labelHeight: 2.2 },
  hopC: { label: "Entrada da loja", kind: "core-router", position: onScreen(3.6, 3), labelHeight: 2.2 },
  switch: { label: "Switch", kind: "switch", position: onScreen(7.4, -3.4), labelHeight: 1.5 },
  firewall: { label: "Firewall", kind: "firewall", position: onScreen(13, -0.6), labelHeight: 3.7 },
  server: { label: "Servidor", kind: "server", position: onScreen(18.2, 2), labelHeight: 5 },
} as const satisfies Record<string, MapNode>

type NodeId = keyof typeof NODES

const island = (id: NodeId, radius: number) => ({ id, center: NODES[id].position, radius, sides: 48 })

/** An archipelago: one island per hop, and a sonar that calls from one end to the other. */
export const PING_MAP: JourneyMap = {
  theme: { ground: "map-ping-ground", plate: "map-ping-plate", cable: "map-ping-cable", device: "map-ping-device" },
  core: "ball",
  nodes: NODES,
  links: [
    ["host", "home"],
    ["home", "hopA"],
    ["hopA", "hopB"],
    ["hopB", "hopC"],
    ["hopC", "switch"],
    ["switch", "firewall"],
    ["firewall", "server"],
  ],
  plates: [
    island("host", 2.8),
    island("home", 2.4),
    island("hopA", 2.2),
    island("hopB", 2.2),
    island("hopC", 2.2),
    island("switch", 2.7),
    island("firewall", 3),
    island("server", 2.6),
  ],
}

const above = (id: NodeId, height: number) => atHeight(NODES[id].position, height)
const thereAndBack = (path: readonly Vec3[]) => [...path, ...path.slice(0, -1).reverse()]

/** Middle of the packet when it slides over the cables. */
const ON_THE_CABLE = 0.75
const AT_SWITCH = above("switch", 2.3)
const AT_SERVER = above("server", 5.9)
const BEFORE_FIREWALL = between(NODES.switch.position, NODES.firewall.position, 0.62, 0.95)
const AT_THE_WALL = between(NODES.switch.position, NODES.firewall.position, 0.86, 0.95)
const AFTER_FIREWALL = between(NODES.firewall.position, NODES.server.position, 0.42, 0.95)

const FLOOR = { base: 3, gap: 1.05 }
/** Floors of the stack over the computer, from the top. Matches the effect that draws them. */
export const FLOORS = [
  { id: "aplicacao", text: "Aplicação: fora", used: false, color: "layer-application" },
  { id: "transporte", text: "Transporte: fora", used: false, color: "layer-transport" },
  { id: "rede", text: "Rede: ICMP no IP", used: true, color: "layer-network" },
  { id: "enlace", text: "Enlace", used: true, color: "layer-link" },
  { id: "fisica", text: "Física", used: true, color: "layer-physical" },
] as const
export const floorHeight = (i: number) => FLOOR.base + (FLOORS.length - 1 - i) * FLOOR.gap

export const PING_SHOTS = {
  "ping-inicio": {
    target: onScreen(0.4, 0.2, 1),
    view: { width: 45, height: 18 },
    path: thereAndBack([
      ...(["host", "home", "hopA", "hopB", "hopC", "switch", "firewall"] as const).map((id) => above(id, ON_THE_CABLE)),
      atHeight(AFTER_FIREWALL, ON_THE_CABLE),
      AT_SERVER,
    ]),
    packetSize: 1.7,
    focus: ["host", "server"],
    effects: [
      { kind: "waves", center: above("host", 0.2), color: "packet", reach: 6 },
      { kind: "waves", center: above("server", 0.2), color: "done", reach: 6 },
    ],
  },
  "ping-pilha": {
    target: above("host", 4),
    view: { width: 11, height: 12.5 },
    path: [above("host", floorHeight(2) + 0.45), above("host", 2.3)],
    focus: ["host"],
    tags: FLOORS.map(({ id, text }, i) => ({
      id: `camada-${id}`,
      text,
      position: atHeight(onScreen(-14.7, 3), floorHeight(i)),
    })),
    effects: [{ kind: "layers", center: NODES.host.position }],
  },
  "ping-rede": {
    target: onScreen(-4.4, 0.8, 0.8),
    view: { width: 23, height: 15 },
    path: (["home", "hopA", "hopB", "hopC"] as const).map((id) => above(id, 2.5)),
    hop: 1.6,
    focus: ["home", "hopA", "hopB", "hopC"],
    effects: (["hopA", "hopB", "hopC"] as const).map((id) => ({
      kind: "waves" as const,
      center: above(id, 0.2),
      color: "layer-network" as const,
      reach: 3.4,
    })),
  },
  "ping-enlace": {
    target: atHeight(NODES.switch.position, 1),
    view: { width: 12, height: 9 },
    path: [above("hopC", 2.5), AT_SWITCH, BEFORE_FIREWALL],
    hop: 0.6,
    focus: ["switch"],
  },
  "ping-fisica": {
    target: between(NODES.switch.position, NODES.firewall.position, 0.5, 0.5),
    view: { width: 9, height: 7 },
    path: [AT_SWITCH, BEFORE_FIREWALL],
    focus: [],
    effects: [
      {
        kind: "pulses",
        from: atHeight(NODES.switch.position, 0.45),
        to: atHeight(NODES.firewall.position, 0.45),
        color: "layer-physical",
        count: 9,
        size: 0.42,
      },
    ],
  },
  "ping-seguranca": {
    target: above("firewall", 1.4),
    view: { width: 13, height: 10 },
    // The ping stops at the wall while the rest of the traffic goes through.
    path: [AT_SWITCH, BEFORE_FIREWALL, AT_THE_WALL],
    focus: ["firewall"],
    effects: [
      {
        kind: "pulses",
        from: atHeight(NODES.switch.position, 0.45),
        to: atHeight(NODES.server.position, 0.45),
        color: "layer-network",
        count: 6,
        size: 0.5,
      },
    ],
  },
  "ping-destino": {
    target: above("server", 2.8),
    view: { width: 12, height: 11 },
    path: thereAndBack([AFTER_FIREWALL, atHeight(AFTER_FIREWALL, 5.6), AT_SERVER]),
    focus: ["server"],
    effects: [{ kind: "waves", center: above("server", 0.2), color: "done", reach: 5 }],
  },
} satisfies Partial<Record<StopId, Shot>>
