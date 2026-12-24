import type { NodeId } from "@/engines/application/visit"
import { atHeight, onScreen } from "@/scenes/shared/isometric"
import type { Vec3, View } from "@/scenes/shared/types"

export const VIEW: View = { width: 19, height: 15.5 }
export const SERVER_SCALE = 0.55
export const MESSAGE = { height: 1.2, size: 0.75 }

export const NODES: Record<NodeId, { position: Vec3 }> = {
  client: { position: onScreen(-6.6, 2.4) },
  resolver: { position: onScreen(-1.6, -2) },
  root: { position: onScreen(6.4, -3.8) },
  tld: { position: onScreen(6.4, 0.4) },
  authoritative: { position: onScreen(6.4, 4.6) },
  web: { position: onScreen(0.6, 4.6) },
}
export const NODE_IDS = Object.keys(NODES) as NodeId[]

export const LINKS: readonly (readonly [NodeId, NodeId])[] = [
  ["client", "resolver"],
  ["resolver", "root"],
  ["resolver", "tld"],
  ["resolver", "authoritative"],
  ["client", "web"],
]

export const ANCHORS: Record<string, Vec3> = Object.fromEntries(
  NODE_IDS.map((id) => [id, atHeight(NODES[id].position, id === "client" ? 2.7 : 3.2)]),
)
