import type { Step } from "@/lib/routing/dijkstra";

import { ROUTERS, SOURCE, type RouterId } from "./network";

const TARGETS = ROUTERS.filter((id) => id !== SOURCE);

type DijkstraTableProps = {
  steps: readonly Step<RouterId>[];
  current: number;
  onSelect: (step: number) => void;
};

/** One row per step: which router was settled and the best known distances after it. */
export default function DijkstraTable({ steps, current, onSelect }: DijkstraTableProps) {
  return (
    <table className="w-full table-fixed text-center font-mono text-xs">
      <thead>
        <tr className="text-ink-muted">
          <th scope="col" className="w-20 pb-1 text-left font-normal">
            Fixado
          </th>
          {TARGETS.map((id) => (
            <th key={id} scope="col" className="pb-1 font-normal">
              {id}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {steps.map(({ settled, distance, previous }, i) => {
          const before = steps[i - 1];
          return (
            <tr key={i} data-state={i === current ? "current" : i > current ? "future" : "past"} className="dijkstra-row">
              <th scope="row" className="text-left font-normal">
                <button
                  type="button"
                  aria-current={i === current ? "step" : undefined}
                  aria-label={`Passo ${i + 1}: fixa ${settled[i]}`}
                  onClick={() => onSelect(i)}
                  className="w-full cursor-pointer px-1.5 py-0.5 text-left"
                >
                  {i + 1}. {settled[i]}
                </button>
              </th>
              {TARGETS.map((id) => {
                const alreadySettled = before?.settled.includes(id);
                const improved = distance[id] !== (before?.distance[id] ?? Infinity);
                return (
                  <td key={id} className={improved ? "font-bold" : undefined}>
                    {alreadySettled ? "" : distance[id] === Infinity ? "∞" : `${distance[id]},${previous[id]}`}
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
