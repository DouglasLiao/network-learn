import { useTranslations } from "next-intl"

import EventText from "@/components/lesson/EventText"
import { NEIGHBOR_TARGETS } from "@/constants/ping"
import { isNeighbor, type LanPing, type LanStep } from "@/engines/ping/neighbors"
import { useNeighborName } from "@/hooks/useNeighborName"

/** The step in progress, or how the latest ping ended. */
export default function NeighborEvent({ current, latest }: { current: LanStep | undefined, latest: LanPing | undefined }) {
  const t = useTranslations("ping-neighbor.lab")
  const shared = useTranslations("ping-shared.lab")
  const nameOf = useNeighborName()

  if (current) {
    const { title, detail, values } = current
    return <EventText name={t(`titles.${title}`, values)} detail={t(`details.${detail}`, values)} />
  }
  if (!latest) return <EventText name={t("results.ready.title")} detail={t("results.ready.detail")} />

  const { target, asked, result } = latest
  const address = NEIGHBOR_TARGETS[target]
  if (result === "unreachable") {
    return <EventText name={t("results.unreachable.title")} detail={t("results.unreachable.detail", { address })} />
  }
  if (result === "silence") return <EventText name={shared("timedOut")} detail={t("results.silence")} />
  const inside = isNeighbor(address)
  const detail = asked ? (inside ? "askedNeighbor" : "askedRouter") : inside ? "knownNeighbor" : "knownRouter"
  return <EventText name={t("results.answered", { name: nameOf(target) })} detail={t(`results.${detail}`)} />
}
