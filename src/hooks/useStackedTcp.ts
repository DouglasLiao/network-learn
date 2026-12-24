import { useMemo, useState } from "react"

import { STACK_FLIGHT, STACK_START } from "@/constants/vpn"
import { download, StackClock, type RunRecord, type StackSettings } from "@/engines/vpn/stacked"

import { useAnimationLoop } from "./useAnimationLoop"

/** Downloads the same files through different tunnels, and remembers how long each one took. */
export function useStackedTcp() {
  const [settings, setSettings] = useState<StackSettings>(STACK_START)
  const [clock] = useState(() => new StackClock())
  const [now, setNow] = useState(0)
  const [phase, setPhase] = useState<"ready" | "running" | "finished">("ready")
  const [records, setRecords] = useState<readonly RunRecord[]>([])
  const run = useMemo(() => download(settings), [settings])
  const running = phase === "running"

  useAnimationLoop(
    running,
    (elapsed) => clock.advance(elapsed),
    () => {
      setNow(Math.min(clock.now, run.total))
      // The last crossing also has to end on the stage.
      if (clock.now < run.total + STACK_FLIGHT) return
      setPhase("finished")
      setRecords([...records, { ...settings, id: records.length + 1, run }])
    },
  )

  return {
    settings,
    clock,
    now,
    phase,
    run,
    records,
    start: () => {
      if (running) return
      clock.restart()
      setNow(0)
      setPhase("running")
    },
    /** Another setting takes the latest download off the chart, but not off the table. */
    configure: (change: Partial<StackSettings>) => {
      if (running) return
      clock.restart()
      setNow(0)
      setPhase("ready")
      setSettings({ ...settings, ...change })
    },
  }
}
