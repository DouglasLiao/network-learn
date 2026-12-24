import { useState } from "react"

import { EMPTY_MEMORY } from "@/constants/application"
import { Playback } from "@/engines/application/playback"
import { visit, type Addresses, type Path, type Visit } from "@/engines/application/visit"

import { useAnimationLoop } from "./useAnimationLoop"
import { useReducedMotion } from "./useReducedMotion"

export type FinishedVisit = Visit & { id: number }

const START = { memory: EMPTY_MEMORY, now: 0, visits: [] as readonly FinishedVisit[] }

/** Plays visits one at a time. What a visit teaches is only remembered once it is over. */
export function useBrowser() {
  const reducedMotion = useReducedMotion()
  const [playback] = useState(() => new Playback())
  const [session, setSession] = useState(START)
  const [loading, setLoading] = useState<ReturnType<typeof visit> | null>(null)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)

  const show = () => {
    setIndex(playback.index)
    if (playback.index < playback.messages.length) return
    setPlaying(false)
    if (!loading) return
    setLoading(null)
    setSession(({ now, visits }) => ({
      now,
      memory: loading.memory,
      visits: [...visits, { ...loading.visit, id: visits.length + 1 }],
    }))
  }

  useAnimationLoop(playing, (elapsed) => playback.advance(elapsed), show)

  const open = (host: string, path: Path, addresses: Addresses) => {
    const next = visit(host, path, session.memory, session.now, addresses)
    playback.start(next.visit.messages)
    // With reduced motion, the reader steps through the messages instead.
    if (reducedMotion) playback.goTo(0)
    setLoading(next)
    setIndex(0)
    setPlaying(!reducedMotion)
  }

  const goTo = (target: number) => {
    setPlaying(false)
    playback.goTo(target)
    show()
  }

  const wait = (seconds: number) => setSession((current) => ({ ...current, now: current.now + seconds }))

  const reset = () => {
    playback.start([])
    setSession(START)
    setLoading(null)
    setIndex(0)
    setPlaying(false)
  }

  return {
    ...session,
    playback,
    messages: playback.messages,
    index,
    loading: loading !== null,
    playing,
    setPlaying,
    open,
    goTo,
    wait,
    reset,
  }
}
