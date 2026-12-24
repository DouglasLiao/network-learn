import { useTranslations } from "next-intl"

import { STACK_HISTORY } from "@/constants/vpn"
import type { RunRecord } from "@/engines/vpn/stacked"

const COLUMNS = ["tunnel", "downloads", "loss", "repeated", "time"] as const

/** Latest runs, the newest first. Empty rows keep the panel from changing size. */
export default function StackTable({ records }: { records: readonly RunRecord[] }) {
  const t = useTranslations("vpn-stack.lab")
  const latest = records.slice(-STACK_HISTORY).reverse()
  return (
    <table className="mt-2 w-full text-sm">
      <caption className="sr-only">{t("table.caption")}</caption>
      <thead>
        <tr className="text-left text-xs text-ink-soft">
          {COLUMNS.map((name, i) => (
            <th key={name} scope="col" className={`font-normal ${i > 0 ? "text-right" : ""}`}>
              {t(`table.${name}`)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: STACK_HISTORY }, (_, i) => {
          const record = latest[i]
          return (
            <tr key={i} className="h-6 border-t border-ink/15 text-right tabular-nums">
              <td className="text-left">{record && t(`carriers.${record.carrier}`)}</td>
              <td>{record?.downloads}</td>
              <td>{record && `${record.loss}%`}</td>
              <td>{record?.run.repeated}</td>
              <td>{record && t("seconds", { time: record.run.total })}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
