"use client"

import { useState, type PointerEvent } from "react"
import { useTranslations } from "next-intl"

import { LINK_RATE, PHASE_COLORS, RATE_CHART } from "@/constants/video"
import { phaseAt, type Fetching } from "@/engines/video/fetching"
import { useDecimal } from "@/hooks/useDecimal"
import { cssColor } from "@/lib/colors"

const { width, height, plot, strip } = RATE_CHART

type RateChartProps = {
  fetching: Fetching
  /** Moment of the download. Nothing after it is drawn. */
  now: number
}

/** How much of the link was in use, and what the gaps were spent on. */
export default function RateChart({ fetching, now }: RateChartProps) {
  const t = useTranslations("video-fetch.lab")
  const decimal = useDecimal()
  const [hoverRatio, setHoverRatio] = useState<number | null>(null)
  const span = Math.ceil(fetching.total / 5) * 5
  const x = (time: number) => plot.left + (time / span) * (plot.right - plot.left)
  const y = (rate: number) => plot.bottom - (rate / LINK_RATE) * (plot.bottom - plot.top)
  const past = fetching.phases.filter(({ start }) => start < now)
  const hovered = hoverRatio !== null && hoverRatio * span < now ? phaseAt(fetching, hoverRatio * span) : undefined

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const position = ((event.clientX - box.left) / box.width) * width
    setHoverRatio(Math.min(1, Math.max(0, (position - plot.left) / (plot.right - plot.left))))
  }

  return (
    <figure>
      <figcaption className="font-display text-lg font-semibold">{t("use")}</figcaption>
      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={t("chart.label", { total: decimal(fetching.total), limit: LINK_RATE })}
          className="w-full touch-pan-y"
          onPointerMove={onPointerMove}
          onPointerLeave={() => setHoverRatio(null)}
        >
          {[0, LINK_RATE / 2, LINK_RATE].map((value) => (
            <g key={value}>
              <path d={`M${plot.left} ${y(value)}H${plot.right}`} className="stroke-ink/15" />
              <text x={plot.left - 6} y={y(value) + 4} textAnchor="end" className="chart-text">
                {value}
              </text>
            </g>
          ))}
          {[0, span / 2, span].map((time) => (
            <text
              key={time}
              x={x(time)}
              y={plot.bottom + 24}
              textAnchor={time === span ? "end" : "middle"}
              className="chart-text"
            >
              {decimal(time)} s
            </text>
          ))}
          {past.map(({ kind, start, end, rate }) => {
            const box = { x: x(start), width: x(Math.min(end, now)) - x(start) }
            const fill = cssColor(PHASE_COLORS[kind])
            // Waiting has no height, so it shows under the axis.
            return kind === "send" ? (
              <rect key={start} {...box} y={y(rate)} height={plot.bottom - y(rate)} fill={fill} />
            ) : (
              <rect key={start} {...box} y={plot.bottom + 2} height={strip} fill={fill} />
            )
          })}
          {hovered && hoverRatio !== null && (
            <path d={`M${x(hoverRatio * span)} ${plot.top}V${plot.bottom}`} className="stroke-ink-soft" />
          )}
        </svg>
        {hovered && hoverRatio !== null && (
          <div
            className="pointer-events-none absolute top-0 border border-ink/30 bg-night px-2 py-1 text-xs"
            style={hoverRatio > 0.5 ? { left: "2.5rem" } : { right: "0.5rem" }}
          >
            <p className="text-ink-muted">{t("chart.moment", { time: decimal(hoverRatio * span) })}</p>
            <p>{t(`phases.${hovered.kind}.title`)}</p>
            <p>
              <strong>{decimal(hovered.rate)}</strong> Mb/s
            </p>
          </div>
        )}
      </div>
      <p className="text-xs text-ink-soft">{t("chart.caption")}</p>
    </figure>
  )
}
