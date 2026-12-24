import { TRIP_PARTS, TRIPS_SHOWN, type TripPart } from "@/constants/ping"
import type { Trip, TripRun } from "@/engines/ping/trip"
import { cssColor } from "@/lib/colors"

import { formatTime, groundName, mediumName, rateName } from "./describe-trip"

const PARTS = Object.keys(TRIP_PARTS) as TripPart[]

/** One way, split into its two parts. The way back is the same. */
export function TripBar({ trip }: { trip: Trip }) {
  const oneWay = trip.roundTrip / 2
  return (
    <>
      <h2 className="mb-2 font-display text-lg font-semibold">Uma ida, por dentro</h2>
      <div aria-hidden="true" className="flex h-5 gap-0.5">
        {PARTS.map((part) => (
          <span
            key={part}
            className="min-w-0.5"
            style={{ width: `${(trip[part] / oneWay) * 100}%`, backgroundColor: cssColor(TRIP_PARTS[part].color) }}
          />
        ))}
      </div>
      <dl className="mt-1.5 text-sm">
        {PARTS.map((part) => (
          <div key={part} className="flex items-center gap-2">
            <span className="size-2.5" style={{ backgroundColor: cssColor(TRIP_PARTS[part].color) }} aria-hidden="true" />
            <dt>{TRIP_PARTS[part].label}</dt>
            <dd className="ml-auto tabular-nums">
              <strong>{formatTime(trip[part])}</strong> <span className="text-ink-soft">{share(trip[part] / oneWay)}</span>
            </dd>
          </div>
        ))}
      </dl>
    </>
  )
}

const share = (value: number) => (value < 0.01 ? "menos de 1%" : value > 0.99 ? "mais de 99%" : `${Math.round(value * 100)}%`)

/** Latest pings, the newest first. Empty rows keep the panel from changing size. */
export function TripTable({ runs }: { runs: readonly TripRun[] }) {
  const latest = runs.slice(-TRIPS_SHOWN).reverse()
  return (
    <table className="mt-3 w-full text-sm">
      <caption className="sr-only">Últimos pings</caption>
      <thead>
        <tr className="text-left text-xs text-ink-soft">
          {["Caminho", "Distância", "Taxa", "Bytes", "RTT"].map((name) => (
            <th key={name} scope="col" className="font-normal last:text-right">
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: TRIPS_SHOWN }, (_, i) => {
          const run = latest[i]
          return (
            <tr key={i} className="h-6 border-t border-ink/15 tabular-nums">
              <td>{run && mediumName(run.settings.medium)}</td>
              <td>{run && groundName(run.settings.distance)}</td>
              <td>{run && rateName(run.settings.rate)}</td>
              <td>{run?.settings.size}</td>
              <td className="text-right">{run && formatTime(run.trip.roundTrip)}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
