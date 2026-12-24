import { useMemo, useState } from "react"

import { VoiceClock } from "@/engines/voice/clock"

import { useAnimationLoop } from "./useAnimationLoop"

/** A run is worked out at once from its settings, and then shown in slow motion. Functions must be stable. */
type VoiceRunOptions<Settings, Result> = {
  start: Settings
  simulate: (settings: Settings) => Result
  endOf: (result: Result) => number
  /** Simulated milliseconds shown in one second. */
  rate: number
}

export function useVoiceRun<Settings extends object, Result>({ start, simulate, endOf, rate }: VoiceRunOptions<Settings, Result>) {
  const [settings, setSettings] = useState(start)
  const [clock] = useState(() => new VoiceClock(rate))
  const [now, setNow] = useState(0)
  const [phase, setPhase] = useState<"ready" | "playing" | "finished">("ready")
  const [runs, setRuns] = useState<readonly Readonly<{ settings: Settings, result: Result }>[]>([])
  const result = useMemo(() => simulate(settings), [simulate, settings])
  const playing = phase === "playing"

  const finish = () => {
    if (!playing) return
    clock.goTo(endOf(result))
    setNow(clock.now)
    setPhase("finished")
    setRuns([...runs, { settings, result }])
  }

  useAnimationLoop(
    playing,
    (elapsed) => clock.advance(elapsed),
    () => (clock.now >= endOf(result) ? finish() : setNow(clock.now)),
  )

  return {
    settings,
    clock,
    now,
    phase,
    playing,
    finished: phase === "finished",
    result,
    /** Every finished run, the oldest first. */
    runs,
    /** Starts over, with other settings if any are given. */
    play: (change: Partial<Settings> = {}) => {
      if (playing) return
      setSettings({ ...settings, ...change })
      clock.goTo(0)
      setNow(0)
      setPhase("playing")
    },
    /** Skips to the end of the run. */
    finish,
    /** Another setting discards the latest run. */
    configure: (change: Partial<Settings>) => {
      if (playing) return
      clock.goTo(0)
      setNow(0)
      setPhase("ready")
      setSettings({ ...settings, ...change })
    },
  }
}
