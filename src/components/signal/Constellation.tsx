import { useTranslations } from "next-intl"

import { DRAWN_SYMBOLS } from "@/constants/signal"
import { SCHEMES, type Reading, type SchemeId } from "@/engines/signal/modulation"

const REACH = 1.9
const round = (value: number) => Number(value.toFixed(3))

/** Received symbols over the points where they should have fallen. */
export default function Constellation({ scheme, readings }: { scheme: SchemeId, readings: readonly Reading[] }) {
  const t = useTranslations("signal.lab")
  const { points } = SCHEMES[scheme]
  return (
    <svg
      role="img"
      aria-label={t("constellation", { points: points.length })}
      viewBox={`${-REACH} ${-REACH} ${2 * REACH} ${2 * REACH}`}
      className="size-40 shrink-0 bg-night"
    >
      <path d={`M${-REACH} 0H${REACH}M0 ${-REACH}V${REACH}`} className="stroke-ink/25" strokeWidth="0.015" />
      {readings.slice(0, DRAWN_SYMBOLS).map(({ at: [x, y], wrong }, i) => (
        <circle
          key={i}
          cx={round(x)}
          cy={round(-y)}
          r="0.035"
          className={wrong ? "fill-danger" : "fill-chart-teal"}
        />
      ))}
      {points.map(([x, y], i) => (
        <circle key={i} cx={round(x)} cy={round(-y)} r="0.05" className="fill-none stroke-ink" strokeWidth="0.025" />
      ))}
    </svg>
  )
}
