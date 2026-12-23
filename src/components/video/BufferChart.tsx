"use client"

import { useState, type PointerEvent } from "react"

import { BUFFER_CHART, BUFFER_LIMIT, VIDEO_TIME } from "@/constants/video"
import type { BufferSample } from "@/engines/video/player"

const { width, height, plot, top } = BUFFER_CHART

type BufferChartProps = { history: readonly BufferSample[], stalls: number }

/** Seconds of video in reserve, from the start until now. */
export default function BufferChart({ history, stalls }: BufferChartProps) {
  const [hoverRatio, setHoverRatio] = useState<number | null>(null)
  const last = history[history.length - 1]
  const span = Math.max(VIDEO_TIME, Math.ceil(last.time / 40) * 40)
  const x = (time: number) => plot.left + (time / span) * (plot.right - plot.left)
  const y = (value: number) => plot.bottom - (value / top) * (plot.bottom - plot.top)

  const line = history.map(({ time, stored }, i) => `${i === 0 ? "M" : "L"}${x(time)} ${y(stored)}`).join("")
  const pauses = history.slice(1).filter(({ stalled }, i) => stalled || history[i].stalled)
  const hovered =
    hoverRatio === null ? undefined : history.findLast(({ time }) => time <= hoverRatio * span && hoverRatio * span <= last.time)

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const position = ((event.clientX - box.left) / box.width) * width
    setHoverRatio(Math.min(1, Math.max(0, (position - plot.left) / (plot.right - plot.left))))
  }

  return (
    <figure>
      <figcaption className="font-display text-lg font-semibold">Vídeo guardado</figcaption>
      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Segundos de vídeo guardados ao longo do tempo. Agora são ${Math.round(last.stored)}, e o vídeo travou ${stalls} vezes.`}
          className="w-full touch-pan-y"
          onPointerMove={onPointerMove}
          onPointerLeave={() => setHoverRatio(null)}
        >
          {pauses.map(({ time }, i) => {
            const from = x(history[history.findIndex((sample) => sample.time === time) - 1].time)
            return <rect key={i} x={from} y={plot.top} width={x(time) - from} height={plot.bottom - plot.top} className="fill-danger/45" />
          })}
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
              {time} s
            </text>
          ))}
          <path
            d={`M${plot.left} ${y(BUFFER_LIMIT)}H${plot.right}`}
            className="stroke-ink-muted"
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />
          <path d={line} fill="none" className="stroke-chart-violet" strokeWidth="2" strokeLinejoin="round" />
          {hovered && <path d={`M${x(hovered.time)} ${plot.top}V${plot.bottom}`} className="stroke-ink-soft" />}
        </svg>
        {hovered && (
          <div
            className="pointer-events-none absolute top-0 border border-ink/30 bg-night px-2 py-1 text-xs"
            style={hovered.time > span / 2 ? { left: "2.5rem" } : { right: "0.5rem" }}
          >
            <p className="text-ink-muted">Aos {Math.round(hovered.time)} s</p>
            <p>
              <strong>{Math.round(hovered.stored)} s</strong> {hovered.stalled ? "guardados, travado" : "guardados"}
            </p>
          </div>
        )}
      </div>
      <p className="text-xs text-ink-soft">
        Em segundos de vídeo. A linha tracejada é o limite, de {BUFFER_LIMIT} s. As faixas vermelhas são as paradas.
      </p>
    </figure>
  )
}
