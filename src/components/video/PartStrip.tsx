import { useTranslations } from "next-intl"

import { LEVELS, PART_COLORS, VIDEO_TIME, type PartState } from "@/constants/video"
import type { PlayerPart } from "@/engines/video/player"
import { cssColor } from "@/lib/colors"

const HEIGHTS = ["h-1/4", "h-2/4", "h-3/4", "h-full"]
const STATES = Object.keys(PART_COLORS) as Exclude<PartState, "ahead">[]

type PartStripProps = { parts: readonly PlayerPart[], position: number }

/** The whole video, one bar for each part. The better the quality, the taller the bar. */
export default function PartStrip({ parts, position }: PartStripProps) {
  const t = useTranslations("video-player.lab.parts")
  return (
    <div>
      <div className="relative flex h-10 items-end gap-px" aria-hidden="true">
        {parts.map(({ level, state }, i) => (
          <span
            key={i}
            className={`flex-1 ${state === "ahead" ? "h-px bg-ink/25" : HEIGHTS[level]}`}
            style={state === "ahead" ? undefined : { backgroundColor: cssColor(PART_COLORS[state]) }}
          />
        ))}
        <span className="absolute inset-y-0 w-0.5 bg-ink" style={{ left: `${(position / VIDEO_TIME) * 100}%` }} />
      </div>
      <p className="mt-1.5 flex flex-wrap gap-x-4 text-xs text-ink-soft">
        {STATES.map((state) => (
          <span key={state} className="flex items-center gap-1.5">
            <span className="size-2.5" style={{ backgroundColor: cssColor(PART_COLORS[state]) }} aria-hidden="true" />
            {t(state)}
          </span>
        ))}
        <span className="sm:ml-auto">{t("height", { worst: LEVELS[0].name, best: LEVELS[LEVELS.length - 1].name })}</span>
      </p>
    </div>
  )
}
