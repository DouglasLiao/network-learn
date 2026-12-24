"use client"

import { useState, type PointerEvent } from "react"
import { useTranslations } from "next-intl"

import { CARRIER_COLORS, CARRIERS, STACK_CHART, STACK_SIZE, type Carrier } from "@/constants/vpn"
import { TAGS } from "@/content/rich"
import { deliveredAt, type Run } from "@/engines/vpn/stacked"
import { cssColor } from "@/lib/colors"

const { width, height, plot } = STACK_CHART
/** Every so many parts, one point of the line. */
const STEP = 6

export type Line = { carrier: Carrier, run: Run, /** Moment up to which it is drawn. */ until: number }

/** Share of the files delivered along the time, one line for each kind of tunnel. */
export default function ProgressChart({ lines }: { lines: readonly Line[] }) {
  const t = useTranslations("vpn-stack.lab")
  const [hoverRatio, setHoverRatio] = useState<number | null>(null)
  const span = Math.ceil(Math.max(...lines.map(({ run }) => run.total)) / 5) * 5
  const x = (time: number) => plot.left + (time / span) * (plot.right - plot.left)
  const y = (percent: number) => plot.bottom - (percent / 100) * (plot.bottom - plot.top)

  const pathOf = ({ run, until }: Line) => {
    const points = run.delivered.flatMap((time, i) =>
      time <= until && (i % STEP === 0 || i === STACK_SIZE - 1) ? [`L${x(time)} ${y(((i + 1) / STACK_SIZE) * 100)}`] : [],
    )
    // A stall is a flat stretch until now.
    return `M${x(0)} ${y(0)}${points.join("")}H${x(until)}`
  }

  const time = hoverRatio === null ? null : hoverRatio * span
  const read = time === null ? [] : lines.filter(({ until }) => until > 0)

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const position = ((event.clientX - box.left) / box.width) * width
    setHoverRatio(Math.min(1, Math.max(0, (position - plot.left) / (plot.right - plot.left))))
  }

  return (
    <figure>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4">
        <span className="font-display text-lg font-semibold">{t("chart.title")}</span>
        <span className="flex gap-3 text-xs text-ink-soft">
          {CARRIERS.map((carrier) => (
            <span key={carrier} className="flex items-center gap-1.5">
              <svg viewBox="0 0 16 4" className="w-4" aria-hidden="true">
                <path
                  d="M0 2H16"
                  stroke={cssColor(CARRIER_COLORS[carrier])}
                  strokeWidth="3"
                  strokeDasharray={carrier === "tcp" ? "5 2" : undefined}
                />
              </svg>
              {t(`carriers.${carrier}`)}
            </span>
          ))}
        </span>
      </figcaption>
      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={t("chart.label")}
          className="w-full touch-pan-y"
          onPointerMove={onPointerMove}
          onPointerLeave={() => setHoverRatio(null)}
        >
          {[0, 50, 100].map((percent) => (
            <g key={percent}>
              <path d={`M${plot.left} ${y(percent)}H${plot.right}`} className="stroke-ink/15" />
              <text x={plot.left - 6} y={y(percent) + 4} textAnchor="end" className="chart-text">
                {percent}%
              </text>
            </g>
          ))}
          {[0, span / 2, span].map((moment) => (
            <text
              key={moment}
              x={x(moment)}
              y={plot.bottom + 17}
              textAnchor={moment === span ? "end" : "middle"}
              className="chart-text"
            >
              {t("chart.tick", { time: moment })}
            </text>
          ))}
          {lines.map((line) => (
            <path
              key={line.carrier}
              d={pathOf(line)}
              fill="none"
              stroke={cssColor(CARRIER_COLORS[line.carrier])}
              strokeWidth="2"
              strokeLinejoin="round"
              strokeDasharray={line.carrier === "tcp" ? "6 2" : undefined}
            />
          ))}
          {time !== null && read.length > 0 && <path d={`M${x(time)} ${plot.top}V${plot.bottom}`} className="stroke-ink-soft" />}
        </svg>
        {time !== null && read.length > 0 && (
          <div
            className="pointer-events-none absolute top-0 border border-ink/30 bg-night px-2 py-1 text-xs"
            style={time > span / 2 ? { left: "2.75rem" } : { right: "0.5rem" }}
          >
            <p className="text-ink-muted">{t("chart.moment", { time })}</p>
            {read.map(({ carrier, run, until }) => (
              <p key={carrier}>
                {t.rich("chart.share", {
                  ...TAGS,
                  percent: Math.round(deliveredAt(run, Math.min(time, until))),
                  carrier: carrier.toUpperCase(),
                })}
              </p>
            ))}
          </div>
        )}
      </div>
    </figure>
  )
}
