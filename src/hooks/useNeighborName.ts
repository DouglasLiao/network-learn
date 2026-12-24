import { useTranslations } from "next-intl"

import type { LanPlace, NeighborTarget } from "@/constants/ping"

/** Name of whoever a ping may go to, or pass through, in the lesson about ARP. One of the targets has no owner. */
export function useNeighborName() {
  const t = useTranslations("ping-neighbor.lab.places")
  const shared = useTranslations("ping-shared.lab")
  return (id: LanPlace | NeighborTarget) => (id === "nobody" ? shared("noOwner") : t(id))
}
