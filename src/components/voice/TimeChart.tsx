"use client"

import { useState, type PointerEvent, type ReactNode } from "react"

import { DELAY_CHART } from "@/constants/voice"
import { useDecimal } from "@/hooks/useDecimal"

const { width, height, plot } = DELAY_CHART

export type Scale = { x: (time: number) => number, y: (value: number) => number }

type TimeChartProps = {
  title: string
  /** Said to those who cannot see the drawing. */
  description: string
  note: ReactNode
  /** Milliseconds from side to side, and the most that fits from the bottom up. */
  span: number
  top: number
  /** What there is to say about a moment, and where exactly. */
  about: (time: number) => { at: number, text: ReactNode } | undefined
  children: (scale: Scale) => ReactNode
}

/** Milliseconds of each thing against the moment in which it happened. Marks go inside; axes and tooltip are here. */
export default function TimeChart({ title, description, note, span, top, about, children }: TimeChartProps) {
  const decimal = useDecimal()
  const [hovered, setHovered] = useState<number | null>(null)
  const x = (time: number) => plot.left + (time / span) * (plot.right - plot.left)
  const y = (value: number) => plot.bottom - (value / top) * (plot.bottom - plot.top)
  const shown = hovered === null ? undefined : about(hovered)

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const ratio = (((event.clientX - box.left) / box.width) * width - plot.left) / (plot.right - plot.left)
    setHovered(Math.min(1, Math.max(0, ratio)) * span)
  }

  return (
    <figure>
      <figcaption className="font-display text-lg font-semibold">{title}</figcaption>
      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={description}
          className="w-full touch-pan-y"
          onPointerMove={onPointerMove}
          onPointerLeave={() => setHovered(null)}
        >
          {[0, top / 2, top].map((value) => (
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
              y={plot.bottom + 17}
              textAnchor={time === span ? "end" : "middle"}
              className="chart-text"
            >
              {`${decimal(time / 1000)} s`}
            </text>
          ))}
          {children({ x, y })}
          {shown && <path d={`M${x(shown.at)} ${plot.top}V${plot.bottom}`} className="stroke-ink-soft" />}
        </svg>
        {shown && (
          <div
            className="pointer-events-none absolute top-0 border border-ink/30 bg-night px-2 py-1 text-xs"
            style={shown.at > span / 2 ? { left: "2.5rem" } : { right: "0.5rem" }}
          >
            {shown.text}
          </div>
        )}
      </div>
      <p className="text-xs text-ink-soft">{note}</p>
    </figure>
  )
}

/** Dashed line at a height that matters. */
export function LimitLine({ y }: { y: number }) {
  return <path d={`M${plot.left} ${y}H${plot.right}`} className="stroke-ink-soft" strokeWidth="1.5" strokeDasharray="6 4" />
}
