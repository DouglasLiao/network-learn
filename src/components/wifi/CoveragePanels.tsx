import { useTranslations } from "next-intl"

import {
  BANDS,
  CHANNELS,
  MODULATION_COLORS,
  MODULATIONS,
  NEIGHBOR_CHANNEL,
  SPECTRUM,
  type BandId,
  type Modulation,
} from "@/constants/wifi"
import type { Reading } from "@/engines/wifi/coverage"
import { useDecimal } from "@/hooks/useDecimal"
import { cssColor } from "@/lib/colors"

/** The ladder of modulations. Each step asks for a cleaner signal and carries more. */
export function ModulationLadder({ modulation }: { modulation: Modulation | null }) {
  const t = useTranslations("wifi-coverage.lab")
  const reached = modulation ? MODULATIONS.indexOf(modulation) : -1
  return (
    <ol aria-label={t("ladder")} className="grid grid-cols-3 gap-1 text-xs sm:grid-cols-9">
      {MODULATIONS.map(({ name, coding, snr }, i) => (
        <li
          key={i}
          aria-current={i === reached || undefined}
          className={`border-2 px-1 py-0.5 text-center whitespace-nowrap ${i === reached ? "font-semibold text-night" : "text-ink-soft"}`}
          style={{
            borderColor: i <= reached ? cssColor(MODULATION_COLORS[name]) : "transparent",
            backgroundColor: i === reached ? cssColor(MODULATION_COLORS[name]) : undefined,
          }}
        >
          {name} {coding.join("/")}
          <br />
          {snr} dB
        </li>
      ))}
    </ol>
  )
}

type BandTableProps = {
  choices: readonly { id: BandId, reading: Reading }[]
  band: BandId
}

/** The same place in the three bands. */
export function BandTable({ choices, band }: BandTableProps) {
  const t = useTranslations("wifi-coverage.lab")
  const decimal = useDecimal()
  return (
    <table className="w-full text-sm">
      <caption className="mb-1 text-left font-display text-lg font-semibold">{t("table.caption")}</caption>
      <thead>
        <tr className="text-right text-xs text-ink-soft">
          <th scope="col" className="text-left font-normal">
            {t("band")}
          </th>
          <th scope="col" className="font-normal">
            {t("signal")}
          </th>
          <th scope="col" className="font-normal">
            {t("table.snr")}
          </th>
          <th scope="col" className="font-normal">
            {t("table.rate")}
          </th>
        </tr>
      </thead>
      <tbody>
        {choices.map(({ id, reading: { signal, snr, yours } }) => (
          <tr key={id} className={`border-t border-ink/15 text-right tabular-nums ${id === band ? "text-packet" : ""}`}>
            <th scope="row" className="py-0.5 text-left">
              {decimal(Number(id))} GHz
            </th>
            <td>{Math.round(signal)} dBm</td>
            <td>{Math.round(snr)} dB</td>
            <td className="font-semibold">{Math.round(yours)} Mb/s</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const { width, height, floor, mine, theirs, slope } = SPECTRUM
const NUMBERS = Array.from({ length: CHANNELS.max }, (_, i) => i + 1)
/** Room on both sides for the channels at the ends, which are wider than the distance between two of them. */
const MARGIN = 2.6
const x = (channel: number) => ((channel - 1 + MARGIN) / (CHANNELS.max - 1 + 2 * MARGIN)) * width
const HALF = BANDS[0].width / CHANNELS.step / 2

const shape = (channel: number, top: number) =>
  `M${x(channel - HALF)} ${floor}l${slope} ${-top}H${x(channel + HALF) - slope}l${slope} ${top}`

/** Channels of the 2.4 GHz band, and how much of the air each network covers. */
export function SpectrumChart({ channel }: { channel: number | null }) {
  const t = useTranslations("wifi-coverage.lab.spectrum")
  const shared = useTranslations("wifi-shared.lab")
  return (
    <figure className="mt-3">
      <figcaption className="text-sm text-ink-soft">
        {t(channel === null ? "captionAway" : "caption")}
      </figcaption>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={
          channel === null ? t("altAway", { neighbor: NEIGHBOR_CHANNEL }) : t("alt", { neighbor: NEIGHBOR_CHANNEL, channel })
        }
        className="w-full"
      >
        <path d={shape(NEIGHBOR_CHANNEL, theirs)} fillOpacity="0.35" className="fill-danger stroke-danger" strokeWidth="2" />
        {channel !== null && (
          <path d={shape(channel, mine)} fillOpacity="0.2" className="fill-packet stroke-packet" strokeWidth="2" />
        )}
        <path d={`M0 ${floor}H${width}`} className="stroke-ink/40" />
        {NUMBERS.map((number) => (
          <text key={number} x={x(number)} y={floor + 15} textAnchor="middle" className="chart-text">
            {number}
          </text>
        ))}
      </svg>
      <p className="flex gap-4 text-xs text-ink-soft">
        {channel !== null && (
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 bg-packet" aria-hidden="true" />
            {shared("you")}
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 bg-danger" aria-hidden="true" />
          {t("neighbor")}
        </span>
      </p>
    </figure>
  )
}
