import { useMemo, useState } from "react"

import { BANDS, COVERAGE_START, type BandId } from "@/constants/wifi"
import { centerOf, measure, survey, type Cell, type Impact } from "@/engines/wifi/coverage"

type Settings = Readonly<{ band: BandId, channel: number } & Cell>

const impactOf = (settings: Settings) => measure(centerOf(settings), settings.band, settings.channel).impact

/** Takes a notebook around the house and measures what it gets. */
export function useCoverage() {
  const [settings, setSettings] = useState<Settings>(COVERAGE_START)
  /** What the neighbor already did to the notebook since it last moved. */
  const [impacts, setImpacts] = useState<readonly Impact[]>(() => [impactOf(COVERAGE_START)])
  const { band, channel, column, row } = settings

  return {
    settings,
    impacts,
    reading: measure(centerOf(settings), band, channel),
    readings: useMemo(() => survey(band, channel), [band, channel]),
    /** Each band at the same place. */
    choices: BANDS.map(({ id, label }) => ({ id, label, reading: measure(centerOf({ column, row }), id, channel) })),
    configure: (change: Partial<Settings>) => {
      const next = { ...settings, ...change }
      const moved = next.column !== column || next.row !== row
      setSettings(next)
      // In another band the neighbor is always away, which would prove nothing about the channel.
      const found = next.band === "2.4" ? [impactOf(next)] : []
      setImpacts([...(moved ? [] : impacts), ...found])
    },
  }
}
