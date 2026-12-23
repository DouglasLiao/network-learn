import { useMemo, useState } from "react"

import { VOICE_START } from "@/constants/voice"
import { endOf, simulate, summarize, VoiceClock, type VoiceSettings } from "@/engines/voice/playout"

import { useAnimationLoop } from "./useAnimationLoop"

/** Plays two seconds of speech over a network with loss and jitter, in slow motion. */
export function usePlayout() {
  const [settings, setSettings] = useState<VoiceSettings>(VOICE_START)
  const [clock] = useState(() => new VoiceClock())
  const [now, setNow] = useState(0)
  const [phase, setPhase] = useState<"ready" | "playing" | "finished">("ready")
  const packets = useMemo(() => simulate(settings), [settings])
  const playing = phase === "playing"

  useAnimationLoop(
    playing,
    (elapsed) => clock.advance(elapsed),
    () => {
      setNow(clock.now)
      if (clock.now >= endOf(packets)) setPhase("finished")
    },
  )

  return {
    settings,
    clock,
    now,
    phase,
    packets,
    summary: useMemo(() => summarize(packets, settings), [packets, settings]),
    start: () => {
      if (playing) return
      clock.restart()
      setNow(0)
      setPhase("playing")
    },
    /** Another setting discards the latest run. */
    configure: (change: Partial<VoiceSettings>) => {
      if (playing) return
      clock.restart()
      setNow(0)
      setPhase("ready")
      setSettings({ ...settings, ...change })
    },
  }
}
