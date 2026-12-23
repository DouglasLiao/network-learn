import { useEffect, useEffectEvent } from "react"

import { MAX_FRAME_TIME, PANEL_REFRESH_INTERVAL } from "@/constants/interface"

/** Advances a simulation in real time, in seconds, and refreshes the interface less often. */
export function useAnimationLoop(playing: boolean, advance: (elapsed: number) => void, refresh: () => void) {
  const onFrame = useEffectEvent(advance)
  const onRefresh = useEffectEvent(refresh)

  useEffect(() => {
    if (!playing) return
    let previous = performance.now()
    let refreshed = previous
    let frame = requestAnimationFrame(function tick(time) {
      onFrame(Math.min(Math.max(0, time - previous) / 1000, MAX_FRAME_TIME))
      previous = time
      if (time - refreshed >= PANEL_REFRESH_INTERVAL) {
        refreshed = time
        onRefresh()
      }
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing])
}
