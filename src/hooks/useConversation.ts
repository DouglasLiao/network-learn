import { useState } from "react"

import { usePlayback } from "./usePlayback"

type Turn<State, Step> = { state: State, steps: readonly Step[] }

/**
 * Something that changes by means of conversations, shown one line at a time. What a conversation changes only shows
 * once it is over.
 */
export function useConversation<State, Step>(start: State, timeOnScreen: { min: number, max: number }) {
  const [{ before, after }, setHistory] = useState({ before: start, after: start })
  const [steps, setSteps] = useState<readonly Step[]>([])
  const playback = usePlayback<Step & { position: number, duration: number }>(true, timeOnScreen)
  const { playing, current } = playback

  return {
    playback: playback.playback,
    playing,
    current,
    /** Lines said so far in the latest conversation. */
    said: current ? steps.slice(0, current.position + 1) : steps,
    state: playing ? before : after,
    /** How things will be once the conversation in progress is over. */
    next: after,
    play: (turn: (state: State) => Turn<State, Step>) => {
      if (playing) return
      const { state, steps: next } = turn(after)
      setHistory({ before: after, after: state })
      setSteps(next)
      playback.start(next.map((step, position) => ({ ...step, position, duration: 1 })))
    },
  }
}
