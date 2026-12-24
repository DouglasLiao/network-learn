import { useRef } from "react"

import { STEP_CHAIN_TIME } from "@/constants/interface"

/**
 * Moves the page one stop back or forward. It only scrolls, like the menu, so the scene and the address follow.
 * A tap during the scroll of the previous one counts from where that one was going, or it would be lost.
 */
export function useStopSteps(ids: readonly string[], active: number) {
  const last = useRef({ goal: 0, time: -Infinity })

  /** `time` is that of the event, in milliseconds. */
  return (step: 1 | -1, time: number) => {
    const from = time - last.current.time < STEP_CHAIN_TIME ? last.current.goal : active
    const goal = Math.min(Math.max(from + step, 0), ids.length - 1)
    last.current = { goal, time }
    document.getElementById(ids[goal])?.scrollIntoView({ block: "start" })
  }
}
