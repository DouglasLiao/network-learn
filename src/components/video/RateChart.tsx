"use client"

import { useState, type PointerEvent } from "react"

import { LINK_RATE, PHASES, RATE_CHART } from "@/constants/video"
import { phaseAt, type Fetching } from "@/engines/video/fetching"
import { cssColor } from "@/lib/colors"

import { formatNumber } from "./describe-player"

const { width, height, plot, strip } = RATE_CHART

type RateChartProps = {
  fetching: Fetching
  /** Moment of the download. Nothing after it is drawn. */
  now: number
}

/** How much of the link was in use, and what the gaps were spent on. */
export default function RateChart({ fetching, now }: RateChartProps) {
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
      <figcaption className="font-display text-lg font-semibold">Uso da rede</figcaption>
      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Taxa ao longo de ${formatNumber(fetching.total)} segundos, em megabits por segundo, até o limite de ${LINK_RATE}.`}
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
              {formatNumber(time)} s
            </text>
          ))}
          {past.map(({ kind, start, end, rate }) => {
            const box = { x: x(start), width: x(Math.min(end, now)) - x(start) }
            const fill = cssColor(PHASES[kind].color)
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
            <p className="text-ink-muted">Aos {formatNumber(hoverRatio * span)} s</p>
            <p>{PHASES[hovered.kind].label}</p>
            <p>
              <strong>{formatNumber(hovered.rate)}</strong> Mb/s
            </p>
          </div>
        )}
      </div>
      <p className="text-xs text-ink-soft">Em Mb/s. A faixa sob o eixo mostra as esperas.</p>
    </figure>
  )
}
