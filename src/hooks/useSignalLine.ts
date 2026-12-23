import { useState } from "react"

import { INITIAL_LINE, SIGNAL_BITS } from "@/constants/signal"
import type { LineConfig } from "@/engines/signal/channel"
import { RepeatingLine } from "@/engines/signal/line"

import { useAnimationLoop } from "./useAnimationLoop"

/** A line that keeps sending the same bits, and the controls that change it. */
export function useSignalLine(playing: boolean) {
  const [line] = useState(() => new RepeatingLine(SIGNAL_BITS, INITIAL_LINE))
  const [state, setState] = useState(line.state)

  const refresh = () => setState(line.state)
  useAnimationLoop(playing, (elapsed) => line.advance(elapsed), refresh)

  const configure = (change: Partial<LineConfig>) => {
    line.configure(change)
    refresh()
  }

  const sendAgain = () => {
    line.finish()
    refresh()
  }

  return { line, state, configure, sendAgain }
}
