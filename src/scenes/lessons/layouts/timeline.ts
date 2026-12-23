import type { PlaceId } from "@/engines/arrival/page-load"
import { atHeight, onScreen } from "@/scenes/shared/isometric"
import type { DeviceKind, Vec3, View } from "@/scenes/shared/types"

export const VIEW: View = { width: 19.5, height: 13 }
export const MESSAGE = { height: 1.5, size: 0.75 }

export const PLACES: Record<PlaceId, { label: string, kind: DeviceKind, position: Vec3, scale: number, labelHeight: number }> = {
  client: { label: "Você", kind: "laptop", position: onScreen(-7, 0.6), scale: 1, labelHeight: 2.7 },
  router: { label: "Roteador", kind: "home-router", position: onScreen(-1.4, 0.6), scale: 1.1, labelHeight: 2.6 },
  dns: { label: "DNS", kind: "server", position: onScreen(4, -2.2), scale: 0.6, labelHeight: 3.4 },
  web: { label: "Servidor web", kind: "server", position: onScreen(7.4, 3), scale: 0.8, labelHeight: 4.3 },
}
export const PLACE_IDS = Object.keys(PLACES) as PlaceId[]

export const ANCHORS: Record<string, Vec3> = Object.fromEntries(
  PLACE_IDS.map((id) => [id, atHeight(PLACES[id].position, PLACES[id].labelHeight)]),
)
