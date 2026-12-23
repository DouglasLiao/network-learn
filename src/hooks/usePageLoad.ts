import { useState } from "react"

import { FIRST_VISIT, STEP_IDS, type StepId } from "@/constants/page-load"
import { Playback } from "@/engines/application/playback"
import { loadPage, type Conditions, type LoadMessage } from "@/engines/arrival/page-load"

import { useAnimationLoop } from "./useAnimationLoop"

/** The way from the click to the page: first the reader puts the steps in order, then plays and changes them. */
export function usePageLoad(active: boolean) {
  const [conditions, setConditions] = useState(FIRST_VISIT)
  /** Steps already in their place. */
  const [placed, setPlaced] = useState(0)
  /** Last piece chosen before its time. */
  const [mistake, setMistake] = useState<StepId | null>(null)
  const [playback] = useState(() => new Playback<LoadMessage>())
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)

  const load = loadPage(conditions)
  const complete = placed === STEP_IDS.length

  useAnimationLoop(
    active && playing,
    (elapsed) => playback.advance(elapsed),
    () => {
      setIndex(playback.index)
      if (playback.index >= playback.messages.length) setPlaying(false)
    },
  )

  const start = (messages: readonly LoadMessage[]) => {
    playback.start(messages)
    setIndex(0)
    setPlaying(messages.length > 0)
  }

  /** Tells whether the piece was the next one, and shows what it does. */
  const place = (step: StepId) => {
    const right = STEP_IDS[placed] === step
    setMistake(right ? null : step)
    if (right) {
      setPlaced(placed + 1)
      start(load.messages.filter((message) => message.step === step))
    }
    return right
  }

  return {
    ...load,
    conditions,
    placed,
    mistake,
    complete,
    playback,
    /** Message being shown, if any. */
    current: playing ? playback.messages[index] : undefined,
    place,
    replay: () => start(load.messages),
    change: (next: Partial<Conditions>) => {
      const updated = { ...conditions, ...next }
      setConditions(updated)
      start([])
      return loadPage(updated).total
    },
    restart: () => {
      setConditions(FIRST_VISIT)
      setPlaced(0)
      setMistake(null)
      start([])
    },
  }
}

export type PageLoad = ReturnType<typeof usePageLoad>
