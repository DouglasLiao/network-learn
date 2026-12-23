import type { StopId } from "@/content/lessons"
import { atHeight, onScreen } from "@/scenes/shared/isometric"

import type { JourneyMap, MapNode, Shot } from "./types"

const NODES = {
  ana: { label: "Você", kind: "phone", position: onScreen(-17.4, 0.6), labelHeight: -1.4, scale: 1.3 },
  homeA: { label: "Seu roteador", kind: "home-router", position: onScreen(-11, 3), labelHeight: 2.5 },
  sip: { label: "Servidor SIP", kind: "server", position: onScreen(0, -4.6), labelHeight: 4.6, scale: 0.85 },
  hopA: { label: "Provedor A", kind: "core-router", position: onScreen(-3.8, 1.6), labelHeight: 2.2 },
  hopB: { label: "Provedor B", kind: "core-router", position: onScreen(3.8, 3.4), labelHeight: 2.2 },
  homeB: { label: "Roteador do Beto", kind: "home-router", position: onScreen(11, 1.6), labelHeight: 2.5 },
  beto: { label: "Beto", kind: "phone", position: onScreen(17.4, 3.4), labelHeight: -1.4, scale: 1.3 },
} as const satisfies Record<string, MapNode>

type NodeId = keyof typeof NODES

const stage = (id: NodeId, radius: number) => ({ id, center: NODES[id].position, radius, sides: 4 })

/** Two stages with a call between them. The server at the top only introduces one to the other. */
export const VOICE_MAP: JourneyMap = {
  theme: { ground: "map-voice-ground", plate: "map-voice-plate", cable: "map-voice-cable", device: "map-voice-device" },
  core: "bars",
  nodes: NODES,
  links: [
    ["ana", "homeA"],
    ["homeA", "hopA"],
    ["hopA", "sip"],
    ["hopB", "sip"],
    ["hopA", "hopB"],
    ["hopB", "homeB"],
    ["homeB", "beto"],
  ],
  plates: [
    stage("ana", 3),
    stage("homeA", 2.7),
    stage("sip", 2.7),
    stage("hopA", 2.5),
    stage("hopB", 2.5),
    stage("homeB", 2.7),
    stage("beto", 3),
  ],
}

const above = (id: NodeId, height: number) => atHeight(NODES[id].position, height)

const AT_ANA = above("ana", 4.2)
const AT_SIP = above("sip", 5)
const AT_BETO = above("beto", 4.2)
/** The voice skips the server: it goes from one side to the other over the routers. */
const VOICE_PATH = [
  AT_ANA,
  ...(["homeA", "hopA", "hopB", "homeB"] as const).map((id) => above(id, 2.6)),
  AT_BETO,
]
const speaking = (id: "ana" | "beto") => ({ kind: "equalizer", center: above(id, 4.1) }) as const

export const VOICE_SHOTS = {
  "voz-inicio": {
    target: onScreen(0, 0.4, 1),
    view: { width: 43, height: 19 },
    path: VOICE_PATH,
    packetSize: 1.6,
    focus: ["ana", "beto"],
    effects: [speaking("ana"), speaking("beto")],
  },
  "voz-aplicacao": {
    target: onScreen(0, 0, 1.6),
    view: { width: 42, height: 19 },
    // The invitation and the answer.
    path: [AT_ANA, AT_SIP, AT_BETO, AT_SIP, AT_ANA],
    hop: 1.6,
    packetSize: 1.7,
    focus: ["ana", "sip", "beto"],
    effects: [{ kind: "waves", center: above("beto", 0.2), color: "packet", reach: 5 }],
  },
  "voz-transporte": {
    target: onScreen(0, 0.6, 1.8),
    view: { width: 42, height: 19 },
    path: [AT_ANA],
    focus: ["ana", "beto"],
    effects: [{ kind: "voice", from: AT_ANA, to: AT_BETO }, speaking("beto")],
  },
  "voz-rede": {
    target: onScreen(0, 2, 1),
    view: { width: 29, height: 14 },
    path: VOICE_PATH.slice(1, -1),
    hop: 1.2,
    packetSize: 1.3,
    focus: ["homeA", "hopA", "hopB", "homeB"],
  },
  "voz-seguranca": {
    target: onScreen(11.6, 2, 1.4),
    view: { width: 18, height: 12 },
    path: [above("hopB", 2.6), above("homeB", 2.8)],
    hop: 0.8,
    focus: ["homeB", "beto"],
    effects: [{ kind: "blocked", from: NODES.hopB.position, to: NODES.homeB.position }],
  },
  "voz-destino": {
    target: above("beto", 2.2),
    view: { width: 13, height: 11 },
    path: [above("homeB", 2.8), AT_BETO],
    hop: 0.6,
    focus: ["beto"],
    effects: [speaking("beto")],
  },
} satisfies Partial<Record<StopId, Shot>>
