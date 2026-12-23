"use client"

import { useState, type PointerEvent } from "react"

import { BASE_DELAY, DELAY_CHART, FATES, PACKET_COUNT, PACKET_TIME, type Fate } from "@/constants/voice"
import type { VoicePacket } from "@/engines/voice/playout"
import { cssColor } from "@/lib/colors"

const { width, height, plot, minTop } = DELAY_CHART

/** One shape for each fate, so that color is not the only difference. */
const SHAPES: Record<Fate, string> = {
  heard: "M-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
  recovered: "M0-4 4 0 0 4-4 0Z",
  late: "M0-4 4 3-4 3Z",
  lost: "M-3-3 3 3M3-3-3 3",
}
const FATE_IDS = Object.keys(FATES) as Fate[]

const x = (index: number) => plot.left + ((index + 0.5) / PACKET_COUNT) * (plot.right - plot.left)

function Mark({ fate }: { fate: Fate }) {
  const color = cssColor(FATES[fate].color)
  return fate === "lost" ? (
    <path d={SHAPES.lost} fill="none" stroke={color} strokeWidth="1.8" />
  ) : (
    <path d={SHAPES[fate]} fill={color} />
  )
}

type DelayChartProps = {
  packets: readonly VoicePacket[]
  wait: number
  /** Moment of the run. Nothing after it is drawn. */
  now: number
  count: (fate: Fate) => number
  finished: boolean
}

/** How long each piece took, against the moment in which it had to be there. */
export default function DelayChart({ packets, wait, now, count, finished }: DelayChartProps) {
  const [hovered, setHovered] = useState<number | null>(null)
  const deadline = BASE_DELAY + wait
  const delays = packets.map(({ ready, sent }) => (ready === null ? null : ready - sent))
  const top = Math.max(minTop, Math.ceil(Math.max(deadline, ...delays.map((delay) => delay ?? 0)) / 100) * 100)
  const y = (value: number) => plot.bottom - (value / top) * (plot.bottom - plot.top)

  const isKnown = ({ plays, ready }: VoicePacket) => now >= Math.min(plays, ready ?? plays)
  const pointed = hovered === null ? undefined : packets[hovered]
  const shown = pointed && isKnown(pointed) ? pointed : undefined

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const ratio = (((event.clientX - box.left) / box.width) * width - plot.left) / (plot.right - plot.left)
    setHovered(Math.min(PACKET_COUNT - 1, Math.max(0, Math.floor(ratio * PACKET_COUNT))))
  }

  return (
    <figure>
      <figcaption className="font-display text-lg font-semibold">Demora de cada pacote</figcaption>
      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Demora de cada pacote, em milissegundos. Para ser tocado, ele precisa chegar em até ${deadline}. Os totais estão na lista a seguir.`}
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
          {[0, 1, 2].map((second) => (
            <text
              key={second}
              x={plot.left + (second / 2) * (plot.right - plot.left)}
              y={plot.bottom + 17}
              textAnchor={second === 2 ? "end" : "middle"}
              className="chart-text"
            >
              {second} s
            </text>
          ))}
          <path
            d={`M${plot.left} ${y(deadline)}H${plot.right}`}
            className="stroke-ink-soft"
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />
          {packets.map((packet, i) =>
            isKnown(packet) ? (
              <g key={packet.index} transform={`translate(${x(i)} ${y(delays[i] ?? 0)})`}>
                <Mark fate={packet.fate} />
              </g>
            ) : null,
          )}
          {shown && <path d={`M${x(shown.index)} ${plot.top}V${plot.bottom}`} className="stroke-ink-soft" />}
        </svg>
        {shown && (
          <div
            className="pointer-events-none absolute top-0 border border-ink/30 bg-night px-2 py-1 text-xs"
            style={shown.index > PACKET_COUNT / 2 ? { left: "2.5rem" } : { right: "0.5rem" }}
          >
            <p className="text-ink-muted">
              Pacote {shown.index + 1}, aos {shown.index * PACKET_TIME} ms
            </p>
            <p>
              <strong>{shown.ready === null ? "Nunca" : `${Math.round(shown.ready - shown.sent)} ms`}</strong>{" "}
              {FATES[shown.fate].label.toLowerCase()}
            </p>
          </div>
        )}
      </div>
      <p className="text-xs text-ink-soft">
        Em ms, pelo momento da fala. Quem fica acima da linha tracejada ({deadline} ms) perde a vez.
      </p>
      <ul className="mt-2 grid grid-cols-2 gap-x-4 text-sm">
        {FATE_IDS.map((fate) => (
          <li key={fate} className="flex items-center gap-2">
            <svg viewBox="-5 -5 10 10" className="size-3" aria-hidden="true">
              <Mark fate={fate} />
            </svg>
            {FATES[fate].label}
            <strong className="ml-auto tabular-nums">{finished ? count(fate) : "–"}</strong>
          </li>
        ))}
      </ul>
    </figure>
  )
}
