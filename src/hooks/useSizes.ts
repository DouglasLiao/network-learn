import { useMemo, useState } from "react"

import type { FilmId, PaddingBlock } from "@/constants/video"
import { secretFilm, SizeClock, suspectsOf } from "@/engines/video/sizes"

import { useAnimationLoop } from "./useAnimationLoop"

/** Someone watches a film, and whoever is on the way tries to tell which one by the sizes of its parts. */
export function useSizes() {
  const [block, setBlock] = useState<PaddingBlock>(0)
  const [round, setRound] = useState(0)
  const [clock] = useState(() => new SizeClock())
  const [phase, setPhase] = useState<"ready" | "watching" | "ended" | "guessed">("ready")
  const [count, setCount] = useState(0)
  const [guess, setGuess] = useState<FilmId | null>(null)
  const secret = useMemo(() => secretFilm(round, block), [round, block])
  const seen = useMemo(() => secret.sizes.slice(0, count), [secret, count])
  const canGuess = count > 0 && (phase === "watching" || phase === "ended")

  useAnimationLoop(
    phase === "watching",
    (elapsed) => clock.advance(elapsed),
    () => {
      setCount(clock.seen)
      if (clock.finished) setPhase("ended")
    },
  )

  const reset = (next: "ready" | "watching") => {
    clock.restart()
    setCount(0)
    setGuess(null)
    setPhase(next)
  }

  return {
    block,
    clock,
    phase,
    seen,
    sizes: secret.sizes,
    guess,
    /** Only told after the guess. */
    answer: phase === "guessed" ? secret.film : null,
    suspects: useMemo(() => suspectsOf(seen, block), [seen, block]),
    canGuess,
    start: () => {
      setRound(round + 1)
      reset("watching")
    },
    setPadding: (next: PaddingBlock) => {
      if (phase === "watching") return
      setBlock(next)
      reset("ready")
    },
    accuse: (film: FilmId) => {
      if (!canGuess) return
      setGuess(film)
      setPhase("guessed")
    },
  }
}
