import { useTranslations } from "next-intl"

import EventText from "@/components/lesson/EventText"
import { BROADCAST, type HostId } from "@/constants/link"
import { portOf } from "@/engines/link/lesson-frame"
import type { LanEvent } from "@/engines/link/switched-lan"

/** What the switch did with the latest frame. */
export default function SwitchEvent({ event }: { event: LanEvent | null }) {
  const t = useTranslations("link.lab.events")
  if (!event) return <EventText name={t("empty.name")} detail={t("empty.detail")} />

  const { kind, source, destination } = event
  const id = kind === "flooded" && destination === BROADCAST ? "broadcast" : kind
  const port = destination === BROADCAST ? 0 : portOf(destination as HostId)
  return <EventText name={t(`${id}.name`)} detail={t(`${id}.detail`, { source, destination, port })} />
}
