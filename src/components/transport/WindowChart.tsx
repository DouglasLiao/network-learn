"use client"

import { useState, type PointerEvent } from "react"
import { useTranslations } from "next-intl"

import { CHART, CHART_MIN_TOP, CHART_SPAN } from "@/constants/transport"
import { TAGS } from "@/content/rich"
import type { Sample, TcpSnapshot } from "@/engines/transport/simulation"
import { useDecimal } from "@/hooks/useDecimal"

const { width, height, plot } = CHART

/** Last sample at or before a moment; the window is constant between events. */
const sampleAt = (history: readonly Sample[], time: number) =>
  history.findLast((sample) => sample.time <= time) ?? history[0]

export default function WindowChart({ snapshot }: { snapshot: TcpSnapshot }) {
  const t = useTranslations("transport.lab")
  const decimal = useDecimal()
  const { now, history, events } = snapshot
  const [hoverRatio, setHoverRatio] = useState<number | null>(null)

  const start = Math.max(0, now - CHART_SPAN)
  const visible = [{ ...sampleAt(history, start), time: start }, ...history.filter(({ time }) => time > start)]
  const highest = Math.max(...visible.map(({ cwnd, ssthresh }) => Math.max(cwnd, ssthresh)))
  const top = Math.max(CHART_MIN_TOP, Math.ceil(highest / 8) * 8)

  const x = (time: number) => plot.left + ((time - start) / CHART_SPAN) * (plot.right - plot.left)
  const y = (value: number) => plot.bottom - (value / top) * (plot.bottom - plot.top)
  const stepLine = (key: "cwnd" | "ssthresh") =>
    `M${x(start)} ${y(visible[0][key])}` +
    visible.slice(1).map((sample) => `H${x(sample.time)}V${y(sample[key])}`).join("") +
    `H${x(now)}`

  const losses = events.filter(({ kind, time }) => time > start && (kind === "timeout" || kind === "fast-retransmit"))
  const ticks = Array.from({ length: Math.floor(CHART_SPAN / 10) + 1 }, (_, i) => (Math.ceil(start / 10) + i) * 10).filter(
    (time) => time <= start + CHART_SPAN,
  )

  const hoverTime = hoverRatio === null ? null : Math.min(now, start + hoverRatio * CHART_SPAN)
  const hovered = hoverTime === null ? null : sampleAt(history, hoverTime)

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const position = ((event.clientX - box.left) / box.width) * width
    setHoverRatio(Math.min(1, Math.max(0, (position - plot.left) / (plot.right - plot.left))))
  }

  return (
    <figure>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4">
        <span className="font-display text-lg font-semibold">{t("history.title")}</span>
        <span className="flex gap-3 text-xs text-ink-soft">
          <span className="flex items-center gap-1.5">
            <svg width="16" height="4" aria-hidden="true">
              <path d="M0 2H16" className="stroke-chart-orange" strokeWidth="2" />
            </svg>
            {t("window")}
          </span>
          <span className="flex items-center gap-1.5">
            <svg width="16" height="4" aria-hidden="true">
              <path d="M0 2H16" className="stroke-ink-muted" strokeWidth="1.5" strokeDasharray="6 4" />
            </svg>
            {t("history.threshold")}
          </span>
        </span>
      </figcaption>

      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={t("history.summary", {
            window: decimal(snapshot.cwnd),
            threshold: decimal(snapshot.ssthresh),
          })}
          className="w-full touch-pan-y"
          onPointerMove={onPointerMove}
          onPointerLeave={() => setHoverRatio(null)}
        >
          {[0, top / 2, top].map((value) => (
            <g key={value}>
              <path d={`M${plot.left} ${y(value)}H${plot.right}`} className="stroke-ink/15" />
              <text x={plot.left - 6} y={y(value) + 4} textAnchor="end" className="chart-text">
                {value}
              </text>
            </g>
          ))}
          {ticks.map((time) => (
            <text key={time} x={x(time)} y={plot.bottom + 17} textAnchor="middle" className="chart-text">
              {time}
            </text>
          ))}
          <path d={stepLine("ssthresh")} fill="none" className="stroke-ink-muted" strokeWidth="1.5" strokeDasharray="6 4" />
          <path d={stepLine("cwnd")} fill="none" className="stroke-chart-orange" strokeWidth="2" strokeLinejoin="round" />
          {losses.map(({ id, kind, time, cwnd }) => (
            <g key={id} transform={`translate(${x(time)} ${y(cwnd)})`}>
              {kind === "timeout" ? (
                <path d="M-4-4 4 4M4-4-4 4" className="stroke-ink" strokeWidth="2" />
              ) : (
                <path d="M0-5 5 0 0 5-5 0Z" className="fill-ink stroke-panel" strokeWidth="1.5" />
              )}
            </g>
          ))}
          {hoverTime !== null && (
            <path d={`M${x(hoverTime)} ${plot.top}V${plot.bottom}`} className="stroke-ink-soft" />
          )}
        </svg>

        {hovered && hoverTime !== null && (
          <div
            className="pointer-events-none absolute top-0 border border-ink/30 bg-night px-2 py-1 text-xs"
            style={hoverRatio! > 0.5 ? { left: "2rem" } : { right: "0.5rem" }}
          >
            <p className="text-ink-muted">RTT {decimal(hoverTime)}</p>
            <p>{t.rich("history.windowAt", { value: decimal(hovered.cwnd), ...TAGS })}</p>
            <p>{t.rich("history.thresholdAt", { value: decimal(hovered.ssthresh), ...TAGS })}</p>
          </div>
        )}
      </div>
      <p className="text-xs text-ink-soft">
        {t("history.axes")} <span aria-hidden="true">◆</span> {t("history.fastRetransmit")},{" "}
        <span aria-hidden="true">✕</span> timeout.
      </p>

      <details className="mt-2 text-sm">
        <summary className="cursor-pointer py-0.5 text-ink-soft">{t("history.events")}</summary>
        <div className="mt-2 max-h-32 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-ink-muted">
              <tr>
                <th className="pr-2 font-normal">RTT</th>
                <th className="font-normal">{t("history.what")}</th>
                <th className="text-right font-normal">{t("history.window")}</th>
              </tr>
            </thead>
            <tbody>
              {events.toReversed().map((event) => (
                <tr key={event.id} className="border-t border-ink/15 align-top">
                  <td className="py-1 pr-2 tabular-nums">{decimal(event.time)}</td>
                  <td className="py-1">{t(`events.${event.kind}`, { seq: event.seq })}</td>
                  <td className="py-1 text-right tabular-nums">{decimal(event.cwnd)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  )
}
