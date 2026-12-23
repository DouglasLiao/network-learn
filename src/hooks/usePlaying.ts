import { useState } from "react"

import { useReducedMotion } from "./useReducedMotion"

/** Whether a simulation runs. It starts paused with reduced motion, until the reader chooses otherwise. */
export function usePlaying() {
  const reducedMotion = useReducedMotion()
  const [choice, setChoice] = useState<boolean | null>(null)
  const playing = choice ?? !reducedMotion

  return { playing, togglePlaying: () => setChoice(!playing), play: () => setChoice(true) }
}
