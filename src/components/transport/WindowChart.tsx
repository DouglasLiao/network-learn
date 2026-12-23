"use client";

import { useState, type PointerEvent } from "react";

import type { Sample, TcpSnapshot } from "@/lib/tcp/simulation";

import { describeEvent, formatNumber } from "./events";

const WIDTH = 400;
const HEIGHT = 170;
const PLOT = { left: 26, right: 392, top: 12, bottom: 146 };
/** Round trips visible at once. */
const SPAN = 30;

/** Last sample at or before a moment; the window is constant between events. */
const sampleAt = (history: readonly Sample[], time: number) =>
  history.findLast((sample) => sample.time <= time) ?? history[0];

export default function WindowChart({ snapshot }: { snapshot: TcpSnapshot }) {
  const { now, history, events } = snapshot;
  const [hoverRatio, setHoverRatio] = useState<number | null>(null);

  const start = Math.max(0, now - SPAN);
  const visible = [{ ...sampleAt(history, start), time: start }, ...history.filter(({ time }) => time > start)];
  const highest = Math.max(...visible.map(({ cwnd, ssthresh }) => Math.max(cwnd, ssthresh)));
  const top = Math.max(16, Math.ceil(highest / 8) * 8);

  const x = (time: number) => PLOT.left + ((time - start) / SPAN) * (PLOT.right - PLOT.left);
  const y = (value: number) => PLOT.bottom - (value / top) * (PLOT.bottom - PLOT.top);
  const stepLine = (key: "cwnd" | "ssthresh") =>
    `M${x(start)} ${y(visible[0][key])}` +
    visible.slice(1).map((sample) => `H${x(sample.time)}V${y(sample[key])}`).join("") +
    `H${x(now)}`;

  const losses = events.filter(({ kind, time }) => time > start && (kind === "timeout" || kind === "fast-retransmit"));
  const ticks = Array.from({ length: Math.floor(SPAN / 10) + 1 }, (_, i) => (Math.ceil(start / 10) + i) * 10).filter(
    (time) => time <= start + SPAN,
  );

  const hoverTime = hoverRatio === null ? null : Math.min(now, start + hoverRatio * SPAN);
  const hovered = hoverTime === null ? null : sampleAt(history, hoverTime);

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const position = ((event.clientX - left) / width) * WIDTH;
    setHoverRatio(Math.min(1, Math.max(0, (position - PLOT.left) / (PLOT.right - PLOT.left))));
  };

  return (
    <figure>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4">
        <span className="font-display text-lg font-semibold">Janela ao longo do tempo</span>
        <span className="flex gap-3 text-xs text-ink-soft">
          <span className="flex items-center gap-1.5">
            <svg width="16" height="4" aria-hidden="true">
              <path d="M0 2H16" className="stroke-segment" strokeWidth="2" />
            </svg>
            Janela (cwnd)
          </span>
          <span className="flex items-center gap-1.5">
            <svg width="16" height="4" aria-hidden="true">
              <path d="M0 2H16" className="stroke-ink-muted" strokeWidth="1.5" strokeDasharray="6 4" />
            </svg>
            Limiar (ssthresh)
          </span>
        </span>
      </figcaption>

      <div className="relative">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`Janela de congestionamento em ${formatNumber(snapshot.cwnd)} segmentos e limiar em ${formatNumber(snapshot.ssthresh)}. Os acontecimentos estão na tabela a seguir.`}
          className="w-full touch-pan-y"
          onPointerMove={onPointerMove}
          onPointerLeave={() => setHoverRatio(null)}
        >
          {[0, top / 2, top].map((value) => (
            <g key={value}>
              <path d={`M${PLOT.left} ${y(value)}H${PLOT.right}`} className="stroke-ink/15" />
              <text x={PLOT.left - 6} y={y(value) + 4} textAnchor="end" className="chart-text">
                {value}
              </text>
            </g>
          ))}
          {ticks.map((time) => (
            <text key={time} x={x(time)} y={PLOT.bottom + 17} textAnchor="middle" className="chart-text">
              {time}
            </text>
          ))}
          <path d={stepLine("ssthresh")} fill="none" className="stroke-ink-muted" strokeWidth="1.5" strokeDasharray="6 4" />
          <path d={stepLine("cwnd")} fill="none" className="stroke-segment" strokeWidth="2" strokeLinejoin="round" />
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
            <path d={`M${x(hoverTime)} ${PLOT.top}V${PLOT.bottom}`} className="stroke-ink-soft" />
          )}
        </svg>

        {hovered && hoverTime !== null && (
          <div
            className="pointer-events-none absolute top-0 border border-ink/30 bg-night px-2 py-1 text-xs"
            style={hoverRatio! > 0.5 ? { left: "2rem" } : { right: "0.5rem" }}
          >
            <p className="text-ink-muted">RTT {formatNumber(hoverTime)}</p>
            <p>
              <strong>{formatNumber(hovered.cwnd)}</strong> janela
            </p>
            <p>
              <strong>{formatNumber(hovered.ssthresh)}</strong> limiar
            </p>
          </div>
        )}
      </div>
      <p className="text-xs text-ink-soft">
        Segmentos por tempo, em RTTs. <span aria-hidden="true">◆</span> retransmissão rápida,{" "}
        <span aria-hidden="true">✕</span> timeout.
      </p>

      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-ink-soft">Acontecimentos</summary>
        <div className="mt-2 max-h-32 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-ink-muted">
              <tr>
                <th className="pr-2 font-normal">RTT</th>
                <th className="font-normal">O que houve</th>
                <th className="text-right font-normal">Janela</th>
              </tr>
            </thead>
            <tbody>
              {events.toReversed().map((event) => (
                <tr key={event.id} className="border-t border-ink/15 align-top">
                  <td className="py-1 pr-2 tabular-nums">{formatNumber(event.time)}</td>
                  <td className="py-1">{describeEvent(event)}</td>
                  <td className="py-1 text-right tabular-nums">{formatNumber(event.cwnd)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
