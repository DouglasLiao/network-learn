import { useTranslations } from "next-intl"

import { PHASES, VISITS_SHOWN } from "@/constants/application"
import type { FinishedVisit } from "@/hooks/useBrowser"
import { cssColor } from "@/lib/colors"

const total = ({ time }: FinishedVisit) => time.dns + time.tcp + time.http

/** Where the time of the latest visits went. Bars share one scale. */
export default function VisitTimes({ visits }: { visits: readonly FinishedVisit[] }) {
  const t = useTranslations("application.lab.times")
  const latest = visits.slice(-VISITS_SHOWN).reverse()
  const longest = Math.max(...latest.map(total))

  return (
    <table className="w-full text-sm tabular-nums">
      <caption className="mb-2 text-left font-display text-lg font-semibold">{t("title")}</caption>
      <thead>
        <tr className="text-xs text-ink-soft">
          <th scope="col" className="text-left font-normal">
            {t("address")}
          </th>
          {PHASES.map(({ id, label, color }) => (
            <th key={id} scope="col" className="w-13 text-right font-normal">
              <span aria-hidden="true" className="mr-1 inline-block size-2.5" style={{ backgroundColor: cssColor(color) }} />
              {label}
            </th>
          ))}
          <th scope="col" className="w-12 text-right font-normal">
            {t("total")}
          </th>
        </tr>
      </thead>
      {latest.length === 0 && (
        <tbody>
          <tr>
            <td colSpan={5} className="py-3 text-ink-soft">
              {t("empty")}
            </td>
          </tr>
        </tbody>
      )}
      {latest.map((visit) => (
        <tbody key={visit.id}>
          <tr>
            <th scope="row" className="max-w-0 truncate pt-1.5 text-left font-normal" title={visit.host + visit.path}>
              {visit.host + visit.path}
            </th>
            {PHASES.map(({ id }) => (
              <td key={id} className="pt-1.5 text-right">
                {visit.time[id]}
              </td>
            ))}
            <td className="pt-1.5 text-right font-semibold">{total(visit)}</td>
          </tr>
          <tr aria-hidden="true">
            <td colSpan={5} className="pt-1">
              <div className="flex h-2.5 gap-0.5" style={{ width: `${(total(visit) / longest) * 100}%` }}>
                {PHASES.map(({ id, color }) => (
                  <span key={id} style={{ flex: visit.time[id], backgroundColor: cssColor(color) }} />
                ))}
              </div>
            </td>
          </tr>
        </tbody>
      ))}
    </table>
  )
}
