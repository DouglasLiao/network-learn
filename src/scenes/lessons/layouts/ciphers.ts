import type { Leg } from "@/engines/security/delivery"
import { atHeight, onScreen } from "@/scenes/shared/isometric"
import type { DeviceKind, Vec3, View } from "@/scenes/shared/types"

type PersonId = Leg["from"] | Leg["to"]

export const VIEW: View = { width: 19, height: 13 }
export const PARCEL = { height: 1.5, size: 0.75 }

export const PEOPLE: Record<PersonId, { label: string, kind: DeviceKind, position: Vec3 }> = {
  alice: { label: "Alice", kind: "laptop", position: onScreen(-7, -1.6) },
  router: { label: "Roteador", kind: "core-router", position: onScreen(0, -1.6) },
  bob: { label: "Bob", kind: "laptop", position: onScreen(7, -1.6) },
  eve: { label: "Eva", kind: "laptop", position: onScreen(0, 3.4) },
}
export const PERSON_IDS = Object.keys(PEOPLE) as PersonId[]

export const ANCHORS: Record<string, Vec3> = Object.fromEntries(
  PERSON_IDS.map((id) => [id, atHeight(PEOPLE[id].position, id === "router" ? 2 : 2.7)]),
)
