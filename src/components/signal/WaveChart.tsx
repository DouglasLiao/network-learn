import type { ReactNode } from "react"

import { TRACE } from "@/constants/signal"

const { range, width } = TRACE
const POINTS = 480

/** Rounded because Math.sin may differ in the last digit between the server and the browser. */
const round = (value: number) => Number(value.toFixed(3))

type Curve = { valueAt: (progress: number) => number, className: string, dashed?: boolean }

type WaveChartProps = {
  /** What the drawing shows, for who cannot see it. */
  label: string
  curves: readonly Curve[]
  /** Isolated values, from 0 to 1 along the drawing. */
  dots?: readonly { at: number, value: number }[]
  /** Vertical divisions. */
  divisions?: number
  className?: string
  children?: ReactNode
}

/** Continuous waves along a period of time. */
export default function WaveChart({ label, curves, dots = [], divisions = 1, className = "h-24", children }: WaveChartProps) {
  const pathOf = ({ valueAt }: Curve) =>
    Array.from({ length: POINTS + 1 }, (_, i) => {
      const progress = i / POINTS
      return `${i === 0 ? "M" : "L"}${round(progress * width)} ${round(-valueAt(progress))}`
    }).join("")

  return (
    <div className={`relative w-full bg-night ${className}`} role="img" aria-label={label}>
      <svg
        aria-hidden="true"
        viewBox={`0 ${-range} ${width} ${2 * range}`}
        preserveAspectRatio="none"
        className="absolute inset-0 size-full *:[vector-effect:non-scaling-stroke]"
      >
        {Array.from({ length: divisions - 1 }, (_, i) => (
          <path key={i} d={`M${round(((i + 1) / divisions) * width)} ${-range}V${range}`} className="stroke-ink/15" />
        ))}
        {curves.map((curve) => (
          <path
            key={curve.className}
            d={pathOf(curve)}
            className={curve.className}
            fill="none"
            strokeWidth="2"
            strokeDasharray={curve.dashed ? "6 4" : undefined}
            strokeLinejoin="round"
          />
        ))}
      </svg>
      {/* In HTML, because the drawing stretches and would turn circles into ellipses. */}
      {dots.map(({ at, value }) => (
        <span
          key={at}
          aria-hidden="true"
          className="absolute size-2 -translate-1/2 rounded-full bg-ink"
          style={{ left: `${round(at * 100)}%`, top: `${round(50 - (value / range) * 50)}%` }}
        />
      ))}
      {children}
    </div>
  )
}
