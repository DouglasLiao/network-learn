import { useState } from "react"

import { TAP_RATE, TAP_START } from "@/constants/voice"
import { endOfTap, sentenceOf, tap, type TappedPacket, type TapSettings } from "@/engines/voice/wiretap"

import { useVoiceRun } from "./useVoiceRun"

const RUN = { start: TAP_START, simulate: tap, endOf: endOfTap, rate: TAP_RATE }

/** Calls copied by someone on the way, who then tries to tell what was said. */
export function useWiretap() {
  const { result: packets, ...run } = useVoiceRun<TapSettings, readonly TappedPacket[]>(RUN)
  const [guess, setGuess] = useState<{ call: number, sentence: number } | null>(null)
  const { call } = run.settings
  const sentence = sentenceOf(call)
  const guessed = guess?.call === call ? guess.sentence : null

  return {
    ...run,
    packets,
    sentence,
    /** Only the first guess counts, or three tries would always be enough. */
    guessed,
    right: guessed === sentence,
    guess: (choice: number) => {
      if (run.finished && guessed === null) setGuess({ call, sentence: choice })
    },
    /** What was already heard in one way would give away the answer in another, so every change brings another call. */
    configure: (change: Partial<Omit<TapSettings, "call">>) => run.configure({ ...change, call: call + 1 }),
    listen: () => run.play(run.finished ? { call: call + 1 } : {}),
  }
}
