import { atHeight } from "@/scenes/shared/isometric"
import type { DeviceKind, Vec3 } from "@/scenes/shared/types"

type NetworkNode = {
  label: string
  kind: DeviceKind
  position: Vec3
  /** Height at which the label floats; negative places it below the device. */
  labelHeight: number
}

export const NODES = {
  host: { label: "Seu computador", kind: "laptop", position: [-12, 0, 9], labelHeight: -1.6 },
  home: { label: "Roteador de casa", kind: "home-router", position: [-7, 0, 9], labelHeight: 2.1 },
  ispA: { label: "Provedor A", kind: "core-router", position: [-6.5, 0, 1.5], labelHeight: 1.6 },
  ispB: { label: "Provedor B", kind: "core-router", position: [-1.5, 0, 3.5], labelHeight: 1.6 },
  ispC: { label: "Provedor C", kind: "core-router", position: [-2, 0, -2], labelHeight: 1.6 },
  border: { label: "Roteador de borda", kind: "core-router", position: [5, 0, -2], labelHeight: 1.6 },
  switch: { label: "Switch", kind: "switch", position: [5, 0, -7], labelHeight: 1.5 },
  firewall: { label: "Firewall", kind: "firewall", position: [14, 0, -7], labelHeight: 3.7 },
  server: { label: "Servidor", kind: "server", position: [19, 0, -7], labelHeight: 5 },
} as const satisfies Record<string, NetworkNode>

export type NodeId = keyof typeof NODES

export const NODE_IDS = Object.keys(NODES) as NodeId[]

export const LINKS: readonly (readonly [NodeId, NodeId])[] = [
  ["host", "home"],
  ["home", "ispA"],
  ["ispA", "ispB"],
  ["ispA", "ispC"],
  ["ispB", "border"],
  ["ispC", "border"],
  ["border", "switch"],
  ["switch", "firewall"],
  ["firewall", "server"],
]

/** Ground plates that group devices by who runs that part of the network. */
export const PLATES: readonly { id: string, center: Vec3, size: readonly [number, number] }[] = [
  { id: "casa", center: [-9.5, 0, 9], size: [9.5, 6] },
  { id: "provedores", center: [-3.2, 0, 0.8], size: [10, 9] },
  { id: "datacenter", center: [12.25, 0, -4.5], size: [18.5, 10] },
]

export const LABEL_ANCHORS: Record<string, Vec3> = Object.fromEntries(
  NODE_IDS.map((id) => [id, atHeight(NODES[id].position, NODES[id].labelHeight)]),
)

/** Height from which the home router radiates. */
export const HOME_ANTENNAS = 1.6
