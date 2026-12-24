import { FRAME_COUNT, type FrameKind, type FrameMode } from "@/constants/video"
import type { Frame } from "@/engines/video/frames"

export type FramesState = {
  mode: FrameMode
  clip: readonly Frame[]
  decoded: readonly number[]
  selected: number | null
  lost: number | null
  damaged: ReadonlySet<number>
  playing: boolean
}

type FramesStatus = `lost${FrameKind}` | "playing" | "chooseLoss" | "start" | "needsOne" | "needsTwo" | "complete" | "opened" | "early"
type Lesson = { status: FramesStatus, values: Record<string, string | number> }

/** What the latest choice teaches, with the numbers that the text needs. Frames are counted from 1. */
export function describeFrames({ mode, clip, decoded, selected, lost, damaged, playing }: FramesState): Lesson {
  if (mode === "damage") {
    if (lost === null) return { status: playing ? "playing" : "chooseLoss", values: { total: FRAME_COUNT } }
    return { status: `lost${clip[lost].kind}`, values: { frame: lost + 1, count: damaged.size } }
  }

  if (selected === null) return { status: "start", values: {} }
  const frame = selected + 1
  const { kind, needs } = clip[selected]
  if (!decoded.includes(selected)) {
    const [first, second] = needs.filter((need) => !decoded.includes(need)).map((need) => need + 1)
    return second === undefined
      ? { status: "needsOne", values: { frame, kind, first } }
      : { status: "needsTwo", values: { frame, kind, first, second } }
  }
  if (decoded.length === FRAME_COUNT) return { status: "complete", values: {} }
  // Pictures come out in the order of the screen, so an open one may have to wait.
  const waiting = clip.findIndex(({ index }) => index < selected && !decoded.includes(index)) + 1
  return waiting === 0
    ? { status: "opened", values: { frame } }
    : { status: "early", values: { frame, waiting } }
}
