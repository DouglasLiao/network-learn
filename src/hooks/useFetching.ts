import { useMemo, useState } from "react"

import { FETCH_START } from "@/constants/video"
import { FetchClock, fetchVideo, type FetchSettings } from "@/engines/video/fetching"

import { useAnimationLoop } from "./useAnimationLoop"

export type FetchRun = FetchSettings & { id: number, total: number, used: number }

/** Downloads the same stretch of video in different ways, and remembers how long each one took. */
export function useFetching() {
  const [settings, setSettings] = useState<FetchSettings>(FETCH_START)
  const [clock] = useState(() => new FetchClock())
  const [now, setNow] = useState(0)
  const [phase, setPhase] = useState<"ready" | "running" | "finished">("ready")
  const [runs, setRuns] = useState<readonly FetchRun[]>([])
  const fetching = useMemo(() => fetchVideo(settings), [settings])
  const running = phase === "running"

  useAnimationLoop(
    running,
    (elapsed) => clock.advance(elapsed),
    () => {
      setNow(Math.min(clock.now, fetching.total))
      if (clock.now < fetching.total) return
      setPhase("finished")
      setRuns([...runs, { ...settings, id: runs.length + 1, total: fetching.total, used: fetching.used }])
    },
  )

  return {
    settings,
    clock,
    now,
    phase,
    fetching,
    runs,
    start: () => {
      if (running) return
      clock.restart()
      setNow(0)
      setPhase("running")
    },
    /** Another setting takes the latest download off the chart, but not off the table. */
    configure: (change: Partial<FetchSettings>) => {
      if (running) return
      clock.restart()
      setNow(0)
      setPhase("ready")
      setSettings({ ...settings, ...change })
    },
  }
}
