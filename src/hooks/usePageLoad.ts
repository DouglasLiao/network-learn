import { useState } from "react"

import { FIRST_VISIT, STEP_IDS, type StepId } from "@/constants/page-load"
import { loadPage, type Conditions, type LoadMessage } from "@/engines/arrival/page-load"

import { usePlayback } from "./usePlayback"

/** The way from the click to the page: first the reader puts the steps in order, then plays and changes them. */
export function usePageLoad(active: boolean) {
  const [conditions, setConditions] = useState(FIRST_VISIT)
  /** Steps already in their place. */
  const [placed, setPlaced] = useState(0)
  /** Last piece chosen before its time. */
  const [mistake, setMistake] = useState<StepId | null>(null)
  const { playback, current, start } = usePlayback<LoadMessage>(active)

  const load = loadPage(conditions)
  const complete = placed === STEP_IDS.length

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
    current,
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
