import { useTranslations } from "next-intl"

import { ROUTERS, type RouterId } from "@/constants/routing"
import type { Vector } from "@/engines/routing/distance-vector"

type VectorTableProps = {
  rounds: readonly Vector<RouterId>[]
  destination: RouterId
}

/** One row per exchange, with what each router believes. Shows the latest ones, as many as Dijkstra has steps. */
export default function VectorTable({ rounds, destination }: VectorTableProps) {
  const t = useTranslations("routing.lab")
  const routers = ROUTERS.filter((id) => id !== destination)
  const first = Math.max(0, rounds.length - ROUTERS.length)
  return (
    <table className="w-full table-fixed text-center font-mono text-xs">
      <thead>
        <tr className="text-ink-muted">
          <th scope="col" className="w-20 pb-1 text-left font-normal">
            {t("round")}
          </th>
          {routers.map((id) => (
            <th key={id} scope="col" className="pb-1 font-normal">
              {id}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rounds.slice(first).map((vector, i) => {
          const round = first + i
          const before = rounds[round - 1]
          return (
            <tr key={round} data-state={round === rounds.length - 1 ? "current" : "past"} className="dijkstra-row">
              <th scope="row" className="px-1.5 py-1 text-left font-normal">
                {round}
              </th>
              {routers.map((id) => {
                const { distance, nextHop } = vector[id]
                const changed = distance !== (before?.[id].distance ?? Infinity)
                return (
                  <td key={id} className={changed ? "font-bold" : undefined}>
                    {nextHop === null ? "∞" : `${distance},${nextHop}`}
                  </td>
                )
              })}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
