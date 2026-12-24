import { useTranslations } from "next-intl"

import { HOSTS } from "@/constants/link"
import { addressOf, portOf } from "@/engines/link/lesson-frame"
import type { MediumState } from "@/engines/link/shared-medium"
import type { LanState } from "@/engines/link/switched-lan"

const itemStyle = (active: boolean) =>
  `border-2 px-2 py-1 text-sm ${active ? "border-packet" : "border-ink/25 text-ink-soft"}`

/** What the switch learned about each of its ports. */
export function PortList({ table }: Pick<LanState, "table">) {
  const t = useTranslations("link.lab")
  return (
    <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
      {HOSTS.map((id) => (
        <li key={id} className={itemStyle(id in table)}>
          {t("portName", { port: portOf(id) })}
          <span className="block font-mono text-xs">{id in table ? addressOf(id) : t("unknown")}</span>
        </li>
      ))}
    </ul>
  )
}

/** What each computer on the shared cable is doing. */
export function StationList({ stations }: Pick<MediumState, "stations">) {
  const t = useTranslations("link.lab")
  return (
    <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
      {HOSTS.map((id) => {
        const { status, queued, attempts } = stations[id]
        return (
          <li key={id} className={itemStyle(queued > 0)}>
            {`${id}: ${t(`status.${status}`)}`}
            <span className="block text-xs">
              {t("queue", { queued, attempts })}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
