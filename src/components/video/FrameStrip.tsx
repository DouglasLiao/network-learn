import { useTranslations } from "next-intl"

import { FRAME_KINDS, type FrameMode } from "@/constants/video"
import type { Frame } from "@/engines/video/frames"
import { cssColor } from "@/lib/colors"

type FrameStripProps = {
  mode: FrameMode
  clip: readonly Frame[]
  decoded: readonly number[]
  damaged: ReadonlySet<number>
  selected: number | null
  onPick: (index: number) => void
}

/** All frames, in the order of the screen. Once open, each one tells its turn. */
export default function FrameStrip({ mode, clip, decoded, damaged, selected, onPick }: FrameStripProps) {
  const t = useTranslations("video-frames.lab.strip")
  return (
    <div role="group" aria-label={t("label")} className="grid grid-cols-12 gap-0.5 xl:grid-cols-24">
      {clip.map(({ index, kind }) => {
        const turn = decoded.indexOf(index) + 1
        const bad = damaged.has(index)
        const lit = mode === "damage" || turn > 0
        const state = mode === "damage" ? (bad ? "bad" : "good") : turn > 0 ? "open" : "closed"
        return (
          <button
            key={index}
            type="button"
            aria-current={index === selected || undefined}
            className={`cursor-pointer border-2 py-0.5 text-center leading-tight ${index === selected ? "border-ink" : "border-ink-muted/60"} ${
              lit ? "text-night" : ""
            }`}
            style={lit ? { backgroundColor: cssColor(bad ? "danger" : FRAME_KINDS[kind].color) } : undefined}
            onClick={() => onPick(index)}
          >
            <span className="sr-only">{t(state, { frame: index + 1, kind, turn })}</span>
            <span aria-hidden="true">
              <span className="block text-xs tabular-nums">{index + 1}</span>
              <span className="block font-display font-semibold">{kind}</span>
              {mode === "decode" && (
                <span className="block text-xs tabular-nums">{turn > 0 ? t("turn", { turn }) : "–"}</span>
              )}
            </span>
          </button>
        )
      })}
    </div>
  )
}
