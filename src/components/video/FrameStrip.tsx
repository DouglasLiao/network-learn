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
  return (
    <div role="group" aria-label="Quadros do vídeo" className="grid grid-cols-12 gap-0.5 xl:grid-cols-24">
      {clip.map(({ index, kind }) => {
        const turn = decoded.indexOf(index) + 1
        const bad = damaged.has(index)
        const lit = mode === "damage" || turn > 0
        const state = mode === "damage" ? (bad ? "estragado" : "bom") : turn > 0 ? `aberto na vez ${turn}` : "fechado"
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
            <span className="sr-only">Quadro </span>
            <span className="block text-xs tabular-nums">{index + 1}</span>{" "}
            <span className="block font-display font-semibold">{kind}</span>
            <span className="sr-only">, {state}</span>
            {mode === "decode" && (
              <span aria-hidden="true" className="block text-xs tabular-nums">
                {turn > 0 ? `${turn}º` : "–"}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
