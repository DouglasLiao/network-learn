import { useState } from "react"

import { MAIL_TIME_ON_SCREEN } from "@/constants/email"
import { advance, cut, follow, START, type RelayState, type RelayStep, type RelayTurn } from "@/engines/email/relay"

import { usePlayback } from "./usePlayback"

/** Carries a message over two connections, line by line, with the chance to cut them at any point. */
export function useRelay() {
  const [after, setAfter] = useState(START)
  const { playback, playing, current, start } = usePlayback<RelayStep & { duration: number }>(true, MAIL_TIME_ON_SCREEN)
  const relay = current?.before ?? after

  const show = (state: RelayState, steps: readonly RelayStep[] = []) => {
    setAfter(state)
    start(steps.map((step) => ({ ...step, duration: 1 })))
  }
  const play = (turn: (state: RelayState) => RelayTurn) => {
    if (playing) return
    const { state, steps } = turn(after)
    show(state, steps)
  }

  return {
    playback,
    playing,
    current,
    relay,
    advance: () => play(advance),
    follow: () => play(follow),
    /** The line on its way is lost with the connection. */
    cut: () => show(cut(relay)),
    restart: () => show(START),
  }
}
