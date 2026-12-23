import type { NodeId } from "@/engines/security/perimeter"
import { atHeight, onScreen } from "@/scenes/shared/isometric"
import type { DeviceKind, Vec3, View } from "@/scenes/shared/types"

export const VIEW: View = { width: 20, height: 16 }
export const TRAVELER = { height: 1.1, size: 0.6, fallSpeed: 2 }

export const NODES: Record<
  NodeId,
  { label: string, kind: DeviceKind, position: Vec3, scale: number, labelHeight: number }
> = {
  visitor: { label: "Visitante", kind: "laptop", position: onScreen(-7.6, -3.6), scale: 0.7, labelHeight: 2 },
  admin: { label: "Administrador", kind: "laptop", position: onScreen(-7.6, 0.5), scale: 0.7, labelHeight: 2 },
  attacker: { label: "Atacante", kind: "laptop", position: onScreen(-7.6, 4.6), scale: 0.7, labelHeight: 2 },
  site: { label: "Outro site", kind: "server", position: onScreen(-2.6, 5), scale: 0.5, labelHeight: 2.9 },
  router: { label: "Espião", kind: "core-router", position: onScreen(-2.6, 0.5), scale: 1, labelHeight: 1.9 },
  firewall: { label: "Firewall", kind: "firewall", position: onScreen(2.2, 0.5), scale: 0.8, labelHeight: 3 },
  server: { label: "Servidor", kind: "server", position: onScreen(7.4, -2), scale: 0.6, labelHeight: 3.4 },
  employee: { label: "Funcionário", kind: "laptop", position: onScreen(7.4, 3.8), scale: 0.7, labelHeight: 2 },
}
export const NODE_IDS = Object.keys(NODES) as NodeId[]

export const LINKS: readonly (readonly [NodeId, NodeId])[] = [
  ["visitor", "router"],
  ["admin", "router"],
  ["attacker", "router"],
  ["site", "router"],
  ["router", "firewall"],
  ["firewall", "server"],
  ["firewall", "employee"],
]

/** One plate for the Internet and another for the company. */
export const PLATES: readonly { id: string, position: Vec3, width: number }[] = [
  { id: "internet", position: onScreen(-4.6, 0.6, -0.15), width: 10.2 },
  { id: "company", position: onScreen(6.6, 0.6, -0.15), width: 6 },
]

export const ANCHORS: Record<string, Vec3> = Object.fromEntries(
  NODE_IDS.map((id) => [id, atHeight(NODES[id].position, NODES[id].labelHeight)]),
)
