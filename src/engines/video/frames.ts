import {
  ANCHOR_GAP,
  FRAME_COUNT,
  FRAME_KINDS,
  FRAME_RATE,
  SLOW_FRAME_RATE,
  type FrameKind,
  type GroupSize,
} from "@/constants/video"

export type Frame = Readonly<{
  /** Position on the screen, from 0. */
  index: number
  kind: FrameKind
  /** Frames that have to be decoded before this one. */
  needs: readonly number[]
}>

export type ClipSettings = Readonly<{ group: GroupSize, withB: boolean }>

/** One second of film. Each group begins with an I and ends with a P, so that none depends on another. */
export function buildClip({ group, withB }: ClipSettings): readonly Frame[] {
  const kinds = Array.from({ length: FRAME_COUNT }, (_, index): FrameKind => {
    const place = index % group
    if (place === 0) return "I"
    return !withB || place % ANCHOR_GAP === 0 || place === group - 1 ? "P" : "B"
  })
  return kinds.map((kind, index) => {
    const before = kinds.findLastIndex((other, i) => i < index && other !== "B")
    const after = kinds.findIndex((other, i) => i > index && other !== "B")
    return { index, kind, needs: kind === "I" ? [] : kind === "P" ? [before] : [before, after] }
  })
}

/** Order in which the file brings the frames: each one after those that it needs. */
export const decodingOrder = (clip: readonly Frame[]) => {
  const order: number[] = []
  const add = (index: number) => {
    if (order.includes(index)) return
    clip[index].needs.forEach(add)
    order.push(index)
  }
  clip.forEach(({ index }) => add(index))
  return order
}

/** Frames spoiled by a lost one: itself and whatever was built upon it. */
export function damageOf(clip: readonly Frame[], lost: number): ReadonlySet<number> {
  const damaged = new Set([lost])
  for (const index of decodingOrder(clip)) if (clip[index].needs.some((need) => damaged.has(need))) damaged.add(index)
  return damaged
}

/** Megabits per second. */
export const rateOf = (clip: readonly Frame[]) =>
  (clip.reduce((sum, { kind }) => sum + FRAME_KINDS[kind].size, 0) * 8 * FRAME_RATE) / FRAME_COUNT / 1000

/** Clip shown in slow motion. */
export class FrameClock {
  now = 0

  restart() {
    this.now = 0
  }

  advance(elapsed: number) {
    this.now += elapsed
  }

  /** Frame on the screen. */
  get frame() {
    return Math.min(FRAME_COUNT - 1, Math.floor(this.now * SLOW_FRAME_RATE))
  }

  get finished() {
    return this.now * SLOW_FRAME_RATE >= FRAME_COUNT
  }
}
