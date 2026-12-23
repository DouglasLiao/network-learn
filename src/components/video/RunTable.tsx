import { FETCH_HISTORY } from "@/constants/video"
import type { FetchRun } from "@/hooks/useFetching"

import { distanceName, formatSeconds, modeName } from "./describe-fetch"

/** Latest downloads, the newest first. Empty rows keep the panel from changing size. */
export default function RunTable({ runs }: { runs: readonly FetchRun[] }) {
  const latest = runs.slice(-FETCH_HISTORY).reverse()
  return (
    <table className="mt-3 w-full text-sm">
      <caption className="sr-only">Últimos downloads</caption>
      <thead>
        <tr className="text-left text-xs text-ink-soft">
          {["Pedidos", "Servidor", "Partes", "Tempo", "Uso"].map((name, i) => (
            <th key={name} scope="col" className={`font-normal ${i > 2 ? "text-right" : ""}`}>
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: FETCH_HISTORY }, (_, i) => {
          const run = latest[i]
          return (
            <tr key={i} className="h-6 border-t border-ink/15 tabular-nums">
              <td>{run && modeName(run.mode)}</td>
              <td>{run && distanceName(run.distance)}</td>
              <td>{run && `${run.part} s`}</td>
              <td className="text-right">{run && formatSeconds(run.total)}</td>
              <td className="text-right">{run && `${Math.round(run.used)}%`}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
