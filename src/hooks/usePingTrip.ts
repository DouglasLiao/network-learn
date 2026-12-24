import { useMemo, useState } from "react"

import { TRIP_START } from "@/constants/ping"
import { measure, TripClock, type TripRun, type TripSettings } from "@/engines/ping/trip"

import { useAnimationLoop } from "./useAnimationLoop"

/** Sends a ping over one link and follows its bits, much slower than in reality. */
export function usePingTrip() {
  const [settings, setSettings] = useState<TripSettings>(TRIP_START)
  const [clock] = useState(() => new TripClock())
  const [now, setNow] = useState(0)
  const [phase, setPhase] = useState<"ready" | "playing" | "finished">("ready")
  const [runs, setRuns] = useState<readonly TripRun[]>([])
  const trip = useMemo(() => measure(settings), [settings])
  const playing = phase === "playing"

  const rewind = () => {
    clock.restart()
    setNow(0)
  }

  useAnimationLoop(
    playing,
    (elapsed) => clock.advance(elapsed, trip),
    () => {
      setNow(clock.now)
      if (clock.now < trip.roundTrip) return
      setPhase("finished")
      setRuns([...runs, { settings, trip }])
    },
  )

  return {
    settings,
    trip,
    clock,
    now,
    phase,
    /** Finished pings, oldest first. */
    runs,
    send: () => {
      if (playing) return
      rewind()
      setPhase("playing")
    },
    configure: (change: Partial<TripSettings>) => {
      if (playing) return
      rewind()
      setPhase("ready")
      setSettings({ ...settings, ...change })
    },
  }
}
