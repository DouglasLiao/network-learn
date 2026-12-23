import { useState } from "react"

import { GENERATOR, HOSTS, REDUCED_MOTION_SPEED } from "@/constants/link"
import { SwitchedLan, type LanFrame } from "@/engines/link/switched-lan"

import { useAnimationLoop } from "./useAnimationLoop"
import { useReducedMotion } from "./useReducedMotion"

/** The network of the link lesson. One frame at a time, so that the labels always speak of the same one. */
export function useSwitchedLan() {
  const reducedMotion = useReducedMotion()
  const [lan] = useState(() => new SwitchedLan(HOSTS, GENERATOR))
  const [state, setState] = useState(lan.state)
  const [busy, setBusy] = useState(false)

  const refresh = () => {
    setState(lan.state)
    setBusy(lan.frames.length > 0)
  }
  useAnimationLoop(true, (elapsed) => lan.advance(elapsed * (reducedMotion ? REDUCED_MOTION_SPEED : 1)), refresh)

  const send = (frame: Pick<LanFrame, "source" | "destination" | "bits" | "corrupted">) => {
    if (busy) return
    lan.send(frame)
    refresh()
  }

  const restartSwitch = () => {
    lan.forgetAddresses()
    refresh()
  }

  return { lan, state, busy, send, restartSwitch }
}
