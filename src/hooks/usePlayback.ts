import { useState } from "react"

import type { TIME_ON_SCREEN } from "@/constants/application"
import { Playback, type Timed } from "@/engines/application/playback"

import { useAnimationLoop } from "./useAnimationLoop"

/** Shows a list of messages, one at a time. It only starts when asked to. */
export function usePlayback<T extends Timed>(active = true, timeOnScreen?: typeof TIME_ON_SCREEN) {
  const [playback] = useState(() => new Playback<T>(timeOnScreen))
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)

  useAnimationLoop(
    active && playing,
    (elapsed) => playback.advance(elapsed),
    () => {
      setIndex(playback.index)
      if (playback.index >= playback.messages.length) setPlaying(false)
    },
  )

  return {
    playback,
    playing,
    /** Message being shown, if any. */
    current: playing ? playback.messages[index] : undefined,
    start: (messages: readonly T[]) => {
      playback.start(messages)
      setIndex(0)
      setPlaying(messages.length > 0)
    },
  }
}
