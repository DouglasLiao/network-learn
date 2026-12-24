import { useTranslations } from "next-intl"

import { FETCH_HISTORY } from "@/constants/video"
import { useDecimal } from "@/hooks/useDecimal"
import type { FetchRun } from "@/hooks/useFetching"

const COLUMNS = ["mode", "server", "part", "total", "used"] as const

/** Latest downloads, the newest first. Empty rows keep the panel from changing size. */
export default function RunTable({ runs }: { runs: readonly FetchRun[] }) {
  const t = useTranslations("video-fetch.lab")
  const decimal = useDecimal()
  const latest = runs.slice(-FETCH_HISTORY).reverse()
  return (
    <table className="mt-3 w-full text-sm">
      <caption className="sr-only">{t("runs.title")}</caption>
      <thead>
        <tr className="text-left text-xs text-ink-soft">
          {COLUMNS.map((id, i) => (
            <th key={id} scope="col" className={`font-normal ${i > 2 ? "text-right" : ""}`}>
              {t(`runs.${id}`)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: FETCH_HISTORY }, (_, i) => {
          const run = latest[i]
          return (
            <tr key={i} className="h-6 border-t border-ink/15 tabular-nums">
              <td>{run && t(`modes.${run.mode}`)}</td>
              <td>{run && t(`shortDistances.${run.distance}`)}</td>
              <td>{run && `${run.part} s`}</td>
              <td className="text-right">{run && `${decimal(run.total)} s`}</td>
              <td className="text-right">{run && `${Math.round(run.used)}%`}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
