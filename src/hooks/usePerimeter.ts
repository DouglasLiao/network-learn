import { useState } from "react"

import { INITIAL_SETTINGS } from "@/constants/security"
import { Perimeter, type Settings } from "@/engines/security/perimeter"

import { useAnimationLoop } from "./useAnimationLoop"

/** The firewall with its traffic, and the control that changes its settings. */
export function usePerimeter(playing: boolean) {
  const [perimeter] = useState(() => new Perimeter(INITIAL_SETTINGS))
  const [state, setState] = useState(perimeter.state)

  const refresh = () => setState(perimeter.state)
  useAnimationLoop(playing, (elapsed) => perimeter.advance(elapsed), refresh)

  const configure = (change: Partial<Settings>) => {
    perimeter.configure(change)
    refresh()
  }

  return { perimeter, state, configure }
}
