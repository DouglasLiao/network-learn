import { useTranslations } from "next-intl"

import { TRIP_PARTS, TRIP_RATES, TRIPS_SHOWN } from "@/constants/ping"
import type { Trip, TripRun } from "@/engines/ping/trip"
import { useTripFormat } from "@/hooks/useTripFormat"
import { cssColor } from "@/lib/colors"

const COLUMNS = ["medium", "distance", "rate", "size", "roundTrip"] as const

/** One way, split into its two parts. The way back is the same. */
export function TripBar({ trip }: { trip: Trip }) {
  const t = useTranslations("ping-trip.lab")
  const format = useTripFormat()
  const oneWay = trip.roundTrip / 2
  const share = (value: number) =>
    value < 0.01 ? t("bar.little") : value > 0.99 ? t("bar.most") : `${Math.round(value * 100)}%`

  return (
    <>
      <h2 className="mb-2 font-display text-lg font-semibold">{t("bar.title")}</h2>
      <div aria-hidden="true" className="flex h-5 gap-0.5">
        {TRIP_PARTS.map(({ id, color }) => (
          <span
            key={id}
            className="min-w-0.5"
            style={{ width: `${(trip[id] / oneWay) * 100}%`, backgroundColor: cssColor(color) }}
          />
        ))}
      </div>
      <dl className="mt-1.5 text-sm">
        {TRIP_PARTS.map(({ id, color }) => (
          <div key={id} className="flex items-center gap-2">
            <span className="size-2.5" style={{ backgroundColor: cssColor(color) }} aria-hidden="true" />
            <dt>{t(`parts.${id}`)}</dt>
            <dd className="ml-auto tabular-nums">
              <strong>{format.time(trip[id])}</strong> <span className="text-ink-soft">{share(trip[id] / oneWay)}</span>
            </dd>
          </div>
        ))}
      </dl>
    </>
  )
}

/** Latest pings, the newest first. Empty rows keep the panel from changing size. */
export function TripTable({ runs }: { runs: readonly TripRun[] }) {
  const t = useTranslations("ping-trip.lab")
  const format = useTripFormat()
  const latest = runs.slice(-TRIPS_SHOWN).reverse()
  return (
    <table className="mt-3 w-full text-sm">
      <caption className="sr-only">{t("latest")}</caption>
      <thead>
        <tr className="text-left text-xs text-ink-soft">
          {COLUMNS.map((column) => (
            <th key={column} scope="col" className="font-normal last:text-right">
              {t(`table.${column}`)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: TRIPS_SHOWN }, (_, i) => {
          const run = latest[i]
          return (
            <tr key={i} className="h-6 border-t border-ink/15 tabular-nums">
              <td>{run && t(`media.${run.settings.medium}`)}</td>
              <td>{run && format.length(run.settings.distance)}</td>
              <td>{run && TRIP_RATES.find(({ rate }) => rate === run.settings.rate)?.label}</td>
              <td>{run?.settings.size}</td>
              <td className="text-right">{run && format.time(run.trip.roundTrip)}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
