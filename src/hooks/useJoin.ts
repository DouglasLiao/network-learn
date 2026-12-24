import { useState } from "react"

import { AIR_TIME_ON_SCREEN, COMMON_PASSWORDS, JOIN_STEPS, type JoinStepId } from "@/constants/wifi"
import { createRandom } from "@/engines/random"
import { explains, joinNetwork, type Join } from "@/engines/wifi/join"

import { usePlayback } from "./usePlayback"

export type JoinMessage = {
  id: JoinStepId
  position: number
  from: "laptop" | "router"
  to: "laptop" | "router" | "all"
  duration: number
}
/** What Eva got out of the recorded handshake: the password, or null when no guess worked. */
export type Guess = { found: string | null }

const SEED = 5

/** The laptop starts every exchange but the one of the key, which the router opens. */
const sentByLaptop = (position: number) =>
  JOIN_STEPS[position].phase === "key" ? position % 2 === 1 : position % 2 === 0

/** Joins a network by its password, and lets someone nearby try to find it out. */
export function useJoin() {
  const [random] = useState(() => createRandom(SEED))
  const [attempt, setAttempt] = useState<Join | null>(null)
  const [guess, setGuess] = useState<Guess | null>(null)
  /** Whether the list of common passwords already worked, and whether it already failed. */
  const [tested, setTested] = useState({ cracked: false, resisted: false })
  const { playback, playing, current, start } = usePlayback<JoinMessage>(true, AIR_TIME_ON_SCREEN)

  return {
    playback,
    playing,
    current,
    attempt,
    guess,
    tested,
    /** Messages already on their way or delivered. */
    shown: current ? current.position + 1 : (attempt?.steps.length ?? 0),
    connect: (typed: string, actual: string, ssid: string) => {
      if (playing) return
      const next = joinNetwork(typed, actual, random, ssid)
      setAttempt(next)
      setGuess(null)
      start(
        next.steps.map((id, position) => {
          const fromLaptop = sentByLaptop(position)
          const target = fromLaptop ? "router" : "laptop"
          return {
            id,
            position,
            from: fromLaptop ? "laptop" : "router",
            to: JOIN_STEPS[position].broadcast ? "all" : target,
            duration: 1,
          }
        }),
      )
    },
    /** Tries the common passwords against what went through the air. */
    guessPassword: () => {
      if (playing || !attempt?.joined) return
      const { capture } = attempt
      const found = COMMON_PASSWORDS.find((password) => explains(password, capture)) ?? null
      setGuess({ found })
      setTested(found ? { ...tested, cracked: true } : { ...tested, resisted: true })
    },
    /** The network changed, so nothing that happened before counts. */
    forget: () => {
      setAttempt(null)
      setGuess(null)
      start([])
    },
  }
}
