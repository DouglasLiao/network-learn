import { useState } from "react"

import { DIAGNOSIS_TIME_ON_SCREEN, FEW_TESTS, type DiagnosisPlace, type FaultId, type TestId } from "@/constants/wifi"
import {
  clueBetween,
  HEALTHY,
  runTest,
  shuffledFaults,
  suspectsAfter,
  worldWith,
  type Result,
} from "@/engines/wifi/diagnosis"

import { usePlayback } from "./usePlayback"

export type ProbeStep = Readonly<{
  from: DiagnosisPlace
  to: DiagnosisPlace
  tone: "question" | "answer" | "lost"
  duration: number
}>
export type Verdict = Readonly<
  { guess: FaultId } & ({ right: true, proven: boolean } | { right: false, clue: ReturnType<typeof clueBetween> })
>

const SEED = 2
const DEALT = shuffledFaults(SEED)

function stepsOf({ path, answered }: Result): readonly ProbeStep[] {
  const hops = path.slice(1).map((to, i) => ({ from: path[i], to }))
  const last = path[path.length - 1]
  return [
    ...hops.map((hop) => ({ ...hop, tone: "question" as const, duration: 1 })),
    ...(answered
      ? hops.toReversed().map(({ from, to }) => ({ from: to, to: from, tone: "answer" as const, duration: 1 }))
      : [{ from: last, to: last, tone: "lost" as const, duration: 1 }]),
  ]
}

/** A network with one defect, and the tests that may tell which one. */
export function useDiagnosis() {
  const [turn, setTurn] = useState(0)
  const [results, setResults] = useState<readonly Result[]>([])
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  /** Faults found with enough evidence, and whether few tests were enough once. */
  const [proven, setProven] = useState<readonly FaultId[]>([])
  const [quick, setQuick] = useState(false)
  const { playback, playing, current, start } = usePlayback<ProbeStep>(true, DIAGNOSIS_TIME_ON_SCREEN)
  const fault = DEALT[turn % DEALT.length]
  const solved = verdict?.right === true

  return {
    playback,
    playing,
    current,
    verdict,
    solved,
    proven,
    quick,
    /** The latest result only shows when the packet is back, or lost. */
    results: playing && !solved ? results.slice(0, -1) : results,
    test: (id: TestId) => {
      if (playing || solved) return
      const result = runTest(id, worldWith(fault))
      setResults([...results.filter(({ test }) => test !== id), result])
      setVerdict(null)
      start(stepsOf(result))
    },
    accuse: (guess: FaultId) => {
      if (playing || solved) return
      if (guess !== fault) {
        const done = results.map(({ test }) => test)
        setVerdict({ guess, right: false, clue: clueBetween(guess, fault, done) })
        return
      }
      const isProven = suspectsAfter(results).length === 1
      setVerdict({ guess, right: true, proven: isProven })
      if (isProven) {
        if (!proven.includes(fault)) setProven([...proven, fault])
        if (results.length <= FEW_TESTS) setQuick(true)
      }
      // Fixed: the page opens.
      start(stepsOf(runTest("page", HEALTHY)))
    },
    next: () => {
      if (playing) return
      setTurn(turn + 1)
      setResults([])
      setVerdict(null)
    },
  }
}
