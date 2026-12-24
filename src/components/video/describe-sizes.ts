import type { FilmId, PaddingBlock } from "@/constants/video"

export type SizesState = {
  phase: "ready" | "watching" | "ended" | "guessed"
  block: PaddingBlock
  seen: number
  suspects: number
  /** First part that the film being compared cannot explain, or -1. */
  mismatch: number
  guess: FilmId | null
  answer: FilmId | null
}

/** What the observer can say so far. */
export function describeSizes({ phase, block, seen, suspects, mismatch, guess, answer }: SizesState) {
  if (phase === "ready") return "ready"
  if (phase === "guessed" && answer) {
    if (guess !== answer) return "wrong"
    if (suspects > 1) return "lucky"
    return block === 0 ? "recognized" : "delayed"
  }
  if (phase === "ended" && suspects > 1) return "doubt"
  if (seen === 0) return "waiting"
  return mismatch === -1 ? "fits" : "mismatch"
}
