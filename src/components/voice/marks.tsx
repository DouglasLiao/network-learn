import type { ColorToken } from "@/constants/colors"
import { cssColor } from "@/lib/colors"

/** One shape for each fate, so that color is not the only difference. Each starts from the center of the mark. */
const SHAPES = {
  dot: "m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
  diamond: "m0-4l4 4-4 4-4-4z",
  triangle: "m0-4l4 7h-8z",
  cross: "m-3-3l6 6m0-6l-6 6",
}
export type MarkShape = keyof typeof SHAPES

type MarksProps = { shape: MarkShape, color: ColorToken, points: readonly (readonly [x: number, y: number])[] }

/** Points of a chart that share a meaning, drawn as a single path. */
export function Marks({ shape, color, points }: MarksProps) {
  const path = points.map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}${SHAPES[shape]}`).join("")
  return shape === "cross" ? (
    <path d={path} fill="none" stroke={cssColor(color)} strokeWidth="1.8" />
  ) : (
    <path d={path} fill={cssColor(color)} />
  )
}

type MarkListProps = {
  marks: readonly { shape: MarkShape, color: ColorToken, label: string, value: string }[]
}

/** What each shape means, and how many there are. */
export function MarkList({ marks }: MarkListProps) {
  return (
    <ul className="mt-2 grid grid-cols-2 gap-x-4 text-sm">
      {marks.map(({ shape, color, label, value }) => (
        <li key={label} className="flex items-center gap-2">
          <svg viewBox="-5 -5 10 10" className="size-3 shrink-0" aria-hidden="true">
            <Marks shape={shape} color={color} points={[[0, 0]]} />
          </svg>
          {label}
          <strong className="ml-auto tabular-nums">{value}</strong>
        </li>
      ))}
    </ul>
  )
}
