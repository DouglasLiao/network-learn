import { useState } from "react"

import { SLOT_SECONDS, type HostId } from "@/constants/link"
import { SharedMedium } from "@/engines/link/shared-medium"

import { useAnimationLoop } from "./useAnimationLoop"

/** The shared cable of the link lesson. Nothing moves until the reader sends a frame, so it never starts paused. */
export function useSharedMedium(active: boolean) {
  const [medium, setMedium] = useState(() => new SharedMedium())
  const [state, setState] = useState(medium.state)

  useAnimationLoop(active, (elapsed) => medium.advance(elapsed / SLOT_SECONDS), () => setState(medium.state))

  const send = (...stations: readonly HostId[]) => {
    medium.send(...stations)
    setState(medium.state)
  }

  const restart = () => {
    const next = new SharedMedium(Date.now())
    setMedium(next)
    setState(next.state)
  }

  return { medium, state, send, restart }
}
