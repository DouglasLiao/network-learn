import { COPY_HISTORY, COPY_SERVERS, COPY_SPACE, FILMS } from "@/constants/video"
import type { Copies, Delivery } from "@/engines/video/copies"
import { cssColor } from "@/lib/colors"

import { filmName, formatMilliseconds, placeName } from "./describe-copies"

const SLOTS = Array.from({ length: COPY_SPACE }, (_, i) => i)

/** Films kept in each server, the latest watched first, and the latest requests. Empty rows keep the size of the panel. */
export default function CopyTables({ copies, history }: { copies: Copies, history: readonly Delivery[] }) {
  const latest = history.slice(-COPY_HISTORY).reverse()
  return (
    <>
      <table className="w-full text-sm">
        <caption className="text-left font-display text-lg font-semibold">Cópias guardadas</caption>
        <tbody>
          {COPY_SERVERS.map(({ id, label }) => (
            <tr key={id} className="h-6 border-t border-ink/15">
              <th scope="row" className="w-28 text-left font-normal text-ink-soft">
                {label}
              </th>
              {SLOTS.map((slot) => {
                const film = FILMS.find((option) => option.id === copies.stored[id][slot])
                return (
                  <td key={slot} className="w-36">
                    {film ? (
                      <span className="flex items-center gap-1.5">
                        <span className="size-2.5" style={{ backgroundColor: cssColor(film.color) }} aria-hidden="true" />
                        {film.name}
                      </span>
                    ) : (
                      <span className="text-ink-muted">vazio</span>
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <table className="mt-3 w-full text-sm">
        <caption className="sr-only">Últimos pedidos</caption>
        <thead>
          <tr className="text-left text-xs text-ink-soft">
            {["Filme", "Servidor", "Origem", "Início"].map((name, i) => (
              <th key={name} scope="col" className={`font-normal ${i === 3 ? "text-right" : ""}`}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: COPY_HISTORY }, (_, i) => {
            const run = latest[i]
            return (
              <tr key={i} className="h-6 border-t border-ink/15 tabular-nums">
                <td>{run && filmName(run.film)}</td>
                <td>{run && placeName(run.server)}</td>
                <td>{run && (run.hit && run.server !== "origin" ? "Não usada" : "Buscou")}</td>
                <td className="text-right">{run && formatMilliseconds(run.total)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </>
  )
}
