import { useMemo } from "react"

import { VOICE_RATE, VOICE_START } from "@/constants/voice"
import { endOf, simulate, summarize, type VoicePacket, type VoiceSettings } from "@/engines/voice/playout"

import { useVoiceRun } from "./useVoiceRun"

const RUN = { start: VOICE_START, simulate, endOf, rate: VOICE_RATE }

/** Plays two seconds of speech over a network with loss and jitter, in slow motion. */
export function usePlayout() {
  const { result: packets, ...run } = useVoiceRun<VoiceSettings, readonly VoicePacket[]>(RUN)
  const { settings } = run
  return { ...run, packets, summary: useMemo(() => summarize(packets, settings), [packets, settings]) }
}
