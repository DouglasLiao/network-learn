import { useTranslations } from "next-intl"

import { COPY_HISTORY, COPY_SERVERS, COPY_SPACE, FILMS } from "@/constants/video"
import type { Copies, Delivery } from "@/engines/video/copies"
import { cssColor } from "@/lib/colors"

const SLOTS = Array.from({ length: COPY_SPACE }, (_, i) => i)
const COLUMNS = ["film", "server", "origin", "start"] as const

/** Films kept in each server, the latest watched first, and the latest requests. Empty rows keep the size of the panel. */
export default function CopyTables({ copies, history }: { copies: Copies, history: readonly Delivery[] }) {
  const t = useTranslations("video-copies.lab")
  const shared = useTranslations("video-shared.lab")
  const latest = history.slice(-COPY_HISTORY).reverse()
  return (
    <>
      <table className="w-full text-sm">
        <caption className="text-left font-display text-lg font-semibold">{t("tables.copies")}</caption>
        <tbody>
          {COPY_SERVERS.map((id) => (
            <tr key={id} className="h-6 border-t border-ink/15">
              <th scope="row" className="w-28 text-left font-normal text-ink-soft">
                {t(`places.${id}`)}
              </th>
              {SLOTS.map((slot) => {
                const film = FILMS.find((option) => option.id === copies.stored[id][slot])
                return (
                  <td key={slot} className="w-36">
                    {film ? (
                      <span className="flex items-center gap-1.5">
                        <span className="size-2.5" style={{ backgroundColor: cssColor(film.color) }} aria-hidden="true" />
                        {shared(`films.${film.id}`)}
                      </span>
                    ) : (
                      <span className="text-ink-muted">{t("tables.empty")}</span>
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <table className="mt-3 w-full text-sm">
        <caption className="sr-only">{t("tables.requests")}</caption>
        <thead>
          <tr className="text-left text-xs text-ink-soft">
            {COLUMNS.map((id, i) => (
              <th key={id} scope="col" className={`font-normal ${i === 3 ? "text-right" : ""}`}>
                {t(`tables.${id}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: COPY_HISTORY }, (_, i) => {
            const run = latest[i]
            return (
              <tr key={i} className="h-6 border-t border-ink/15 tabular-nums">
                <td>{run && shared(`films.${run.film}`)}</td>
                <td>{run && t(`places.${run.server}`)}</td>
                <td>{run && t(`tables.${run.hit && run.server !== "origin" ? "unused" : "fetched"}`)}</td>
                <td className="text-right">{run && `${Math.round(run.total)} ms`}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </>
  )
}
