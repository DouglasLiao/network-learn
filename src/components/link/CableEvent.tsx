import { useFormatter, useTranslations } from "next-intl"

import EventText from "@/components/lesson/EventText"
import { HOSTS } from "@/constants/link"
import type { MediumState, StationStatus } from "@/engines/link/shared-medium"

/** What is going on in the shared cable. */
export default function CableEvent({ state: { stations, collisions, delivered } }: { state: MediumState }) {
  const t = useTranslations("link.lab.cable")
  const format = useFormatter()
  const those = (status: StationStatus) => {
    const ids = HOSTS.filter((id) => stations[id].status === status)
    return { who: format.list(ids, { type: "conjunction" }), count: ids.length }
  }
  const [jamming, sending, waiting] = [those("jamming"), those("sending"), those("waiting")]

  if (jamming.count > 0) return <EventText name={t("jamming.name")} detail={t("jamming.detail", jamming)} />
  if (sending.count > 1) return <EventText name={t("together.name")} detail={t("together.detail", sending)} />
  if (sending.count === 1) {
    const others = waiting.count > 0 ? ` ${t("others", waiting)}` : ""
    return <EventText name={t("sending.name", sending)} detail={t("sending.detail") + others} />
  }
  if (those("backing-off").count > 0) return <EventText name={t("backingOff.name")} detail={t("backingOff.detail")} />
  if (waiting.count > 0) return <EventText name={t("busy.name")} detail={t("busy.detail", waiting)} />
  return <EventText name={t("free.name")} detail={t(delivered === 0 ? "free.start" : collisions > 0 ? "free.resent" : "free.arrived")} />
}
