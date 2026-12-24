import { STACK_HISTORY } from "@/constants/vpn"
import type { RunRecord } from "@/engines/vpn/stacked"

import { carrierName, formatTime } from "./describe-stacked"

/** Latest runs, the newest first. Empty rows keep the panel from changing size. */
export default function StackTable({ records }: { records: readonly RunRecord[] }) {
  const latest = records.slice(-STACK_HISTORY).reverse()
  return (
    <table className="mt-2 w-full text-sm">
      <caption className="sr-only">Últimas execuções</caption>
      <thead>
        <tr className="text-left text-xs text-ink-soft">
          {["Túnel", "Downloads", "Perda", "Em dobro", "Tempo"].map((name, i) => (
            <th key={name} scope="col" className={`font-normal ${i > 0 ? "text-right" : ""}`}>
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: STACK_HISTORY }, (_, i) => {
          const record = latest[i]
          return (
            <tr key={i} className="h-6 border-t border-ink/15 text-right tabular-nums">
              <td className="text-left">{record && carrierName(record.carrier)}</td>
              <td>{record?.downloads}</td>
              <td>{record && `${record.loss}%`}</td>
              <td>{record?.run.repeated}</td>
              <td>{record && formatTime(record.run.total)}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
