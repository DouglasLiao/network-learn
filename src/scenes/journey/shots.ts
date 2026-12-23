import type { StopId } from "@/content/lessons"
import { atHeight } from "@/scenes/shared/isometric"
import type { Vec3, View } from "@/scenes/shared/types"

import { NODES, type NodeId } from "./topology"

/**
 * A shot is how one stop of the journey is staged. Layers are not places (application,
 * transport and network all run inside the host), so each stop frames the scene on its own
 * instead of mapping one lesson to one device.
 */
type Shot = {
  /** World point the camera looks at. */
  target: Vec3
  view: View
  /** Waypoints of the packet. From the first lesson on, each path starts where the previous one ends. */
  path: readonly Vec3[]
  /** Enlarges the packet where the camera is far away. */
  packetSize?: number
  /** Height of the hop between waypoints. */
  hop?: number
  focus: readonly NodeId[]
  effect?: "tcp-stream" | "signal" | "blocked-traffic"
  /** The computer talks to its router by radio, so no cable links them. */
  wireless?: boolean
}

const above = (id: NodeId, height: number) => atHeight(NODES[id].position, height)

const AT_HOST = above("host", 3.4)
const AT_HOME = above("home", 2.9)
const AT_BORDER = above("border", 2.5)
const AT_SWITCH = above("switch", 2.3)
const BEFORE_FIREWALL: Vec3 = [11, 0.95, -7]
const AFTER_FIREWALL: Vec3 = [16.4, 0.95, -7]

const ACROSS_THE_ISPS = [AT_HOST, AT_HOME, above("ispA", 2.5), above("ispB", 2.5), AT_BORDER]
/** Middle of the packet when it slides over the cables. */
const ON_THE_CABLE = 0.75
const ALONG_THE_CABLES: readonly Vec3[] = [
  ...(["host", "home", "ispA", "ispB", "border", "switch", "firewall"] as const).map((id) => above(id, ON_THE_CABLE)),
  atHeight(AFTER_FIREWALL, ON_THE_CABLE),
  above("server", 5.9),
]
const INTO_THE_SERVER: readonly Vec3[] = [AFTER_FIREWALL, [16.4, 5.6, -7], above("server", 5.9)]

const PAGE_SHOTS = {
  inicio: {
    target: [1.2, 1, -1.2],
    view: { width: 41, height: 18 },
    path: ALONG_THE_CABLES,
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
    effect: "tcp-stream",
  },
  rede: {
    target: [-2.5, 0.5, 2.5],
    view: { width: 21, height: 16 },
    path: ACROSS_THE_ISPS,
    hop: 1.2,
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
    effect: "signal",
  },
  seguranca: {
    target: [14, 1.4, -7],
    view: { width: 11, height: 9 },
    path: [BEFORE_FIREWALL, AFTER_FIREWALL],
    focus: ["firewall"],
    effect: "blocked-traffic",
  },
  destino: {
    target: [18.6, 2.8, -7],
    view: { width: 10, height: 10 },
    path: INTO_THE_SERVER,
    focus: ["server"],
  },
} satisfies Partial<Record<StopId, Shot>>

/** Question and answer over the air, between the computer and its router. */
const AT_THE_HOUSE: Shot = {
  target: [-9.5, 1.2, 9],
  view: { width: 12, height: 9 },
  path: [AT_HOST, AT_HOME, AT_HOST],
  hop: 0.5,
  focus: ["host", "home"],
  wireless: true,
}

export const SHOTS: Record<StopId, Shot> = {
  ...PAGE_SHOTS,
  // A ping goes and comes back, and its packet is ready without leaving the operating system.
  "ping-inicio": { ...PAGE_SHOTS.inicio, path: [...ALONG_THE_CABLES, ...ALONG_THE_CABLES.slice(0, -1).reverse()] },
  "ping-pilha": PAGE_SHOTS.aplicacao,
  "ping-rede": PAGE_SHOTS.rede,
  "ping-enlace": PAGE_SHOTS.enlace,
  "ping-fisica": PAGE_SHOTS.fisica,
  "ping-seguranca": PAGE_SHOTS.seguranca,
  "ping-destino": {
    ...PAGE_SHOTS.destino,
    path: [...INTO_THE_SERVER, ...INTO_THE_SERVER.slice(0, -1).reverse()],
  },
  "wifi-inicio": { ...AT_THE_HOUSE, view: { width: 15, height: 11 } },
  "wifi-fisica": { ...AT_THE_HOUSE, path: [AT_HOST] },
  "wifi-enlace": AT_THE_HOUSE,
  "wifi-seguranca": AT_THE_HOUSE,
  "wifi-rede": AT_THE_HOUSE,
  "wifi-destino": { ...PAGE_SHOTS.inicio, wireless: true },
}
