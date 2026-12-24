import { useTranslations } from "next-intl"

import { ROUTERS, type RouterId } from "@/constants/routing"
import type { Step } from "@/engines/routing/dijkstra"

type DijkstraTableProps = {
  steps: readonly Step<RouterId>[]
  source: RouterId
  current: number
  onSelect: (step: number) => void
}

/** One row per step: which router was settled and the best known distances after it. */
export default function DijkstraTable({ steps, source, current, onSelect }: DijkstraTableProps) {
  const t = useTranslations("routing.lab")
  const targets = ROUTERS.filter((id) => id !== source)
  return (
    <table className="w-full table-fixed text-center font-mono text-xs">
      <thead>
        <tr className="text-ink-muted">
          <th scope="col" className="w-20 pb-1 text-left font-normal">
            {t("settled")}
          </th>
          {targets.map((id) => (
            <th key={id} scope="col" className="pb-1 font-normal">
              {id}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {steps.map(({ settled, distance, previous }, i) => {
          const before = steps[i - 1]
          return (
            <tr key={i} data-state={i === current ? "current" : i > current ? "future" : "past"} className="dijkstra-row">
              <th scope="row" className="text-left font-normal">
                <button
                  type="button"
                  aria-current={i === current ? "step" : undefined}
                  onClick={() => onSelect(i)}
                  className="w-full cursor-pointer px-1.5 py-1 text-left"
                >
                  <span className="sr-only">{`${t("step")} `}</span>
                  {i + 1}. {settled[i]}
                </button>
              </th>
              {targets.map((id) => {
                const alreadySettled = before?.settled.includes(id)
                const improved = distance[id] !== (before?.distance[id] ?? Infinity)
                return (
                  <td key={id} className={improved ? "font-bold" : undefined}>
                    {alreadySettled ? "" : distance[id] === Infinity ? "∞" : `${distance[id]},${previous[id]}`}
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
