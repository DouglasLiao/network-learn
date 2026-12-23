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
  /** Waypoints of the packet. Each path starts where the previous one ends. */
  path: readonly Vec3[]
  /** Height of the hop between waypoints. */
  hop?: number
  focus: readonly NodeId[]
  effect?: "tcp-stream" | "signal" | "blocked-traffic"
}

const above = (id: NodeId, height: number) => atHeight(NODES[id].position, height)

const AT_HOST = above("host", 3.4)
const AT_HOME = above("home", 2.9)
const AT_BORDER = above("border", 2.5)
const AT_SWITCH = above("switch", 2.3)
const BEFORE_FIREWALL: Vec3 = [11, 0.95, -7]
const AFTER_FIREWALL: Vec3 = [16.4, 0.95, -7]

export const SHOTS: Record<StopId, Shot> = {
  inicio: {
    target: [1.2, 1, -1.2],
    view: { width: 41, height: 18 },
    path: [AT_HOST],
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
    path: [AT_HOST, AT_HOME, above("ispA", 2.5), above("ispB", 2.5), AT_BORDER],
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
    path: [AFTER_FIREWALL, [16.4, 5.6, -7], above("server", 5.9)],
    focus: ["server"],
  },
}

/** Section progress during which the packet travels, then the camera moves on. */
export const TRAVEL = [0.28, 0.62] as const
export const CAMERA_MOVE = [0.7, 1] as const
