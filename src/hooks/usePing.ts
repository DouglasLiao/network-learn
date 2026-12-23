import { useState } from "react"

import { HOP_TIME_ON_SCREEN, MAX_HOPS, SEED, type TargetId } from "@/constants/ping"
import { sendProbe, type Leg, type Outcome, type Probe } from "@/engines/ping/probe"
import { createRandom } from "@/engines/random"

import { usePlayback } from "./usePlayback"

export type Attempt = Probe & { id: number, trace: boolean, outcome: Outcome }
export type PingLeg = Leg & { attempt: number }

/** Sends pings and traceroutes. An attempt only shows up in the list once its last message is over. */
export function usePing() {
  const [random] = useState(() => createRandom(SEED))
  const [attempts, setAttempts] = useState<readonly Attempt[]>([])
  const { playback, playing, current, start } = usePlayback<PingLeg>(true, HOP_TIME_ON_SCREEN)

  const run = (probes: readonly Probe[], loss: number, trace: boolean) => {
    if (playing) return
    const legs: PingLeg[] = []
    const sent: Attempt[] = []
    for (const probe of probes) {
      const id = attempts.length + sent.length
      const { legs: steps, outcome } = sendProbe(probe, loss, random)
      legs.push(...steps.map((leg) => ({ ...leg, attempt: id })))
      sent.push({ ...probe, id, trace, outcome })
      // A traceroute stops at the first answer that is not about the time to live.
      if (trace && (outcome.result === "answered" || outcome.result === "unreachable")) break
    }
    setAttempts([...attempts, ...sent])
    start(legs)
  }

  return {
    playback,
    playing,
    current,
    /** Finished attempts, oldest first. */
    attempts: current ? attempts.slice(0, current.attempt) : attempts,
    send: (probe: Probe, loss: number) => run([probe], loss, false),
    traceRoute: (target: TargetId) =>
      run(
        Array.from({ length: MAX_HOPS }, (_, i) => ({ target, ttl: i + 1, method: "echo" as const })),
        0,
        true,
      ),
  }
}
