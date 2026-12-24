import { useMemo, useState } from "react"

import { FRAMES_START, type FrameMode } from "@/constants/video"
import { buildClip, damageOf, FrameClock, type ClipSettings } from "@/engines/video/frames"

import { useAnimationLoop } from "./useAnimationLoop"

const NO_DAMAGE: ReadonlySet<number> = new Set()

/** One second of film to be decoded by hand, or to be watched with a spoiled frame. */
export function useFrames() {
  const [settings, setSettings] = useState<ClipSettings>(FRAMES_START)
  const [mode, setMode] = useState<FrameMode>("decode")
  /** Frames already decoded, in the order in which it was done. */
  const [decoded, setDecoded] = useState<readonly number[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [lost, setLost] = useState<number | null>(null)
  /** How many pictures each single loss spoiled so far. */
  const [losses, setLosses] = useState<readonly number[]>([])
  const [clock] = useState(() => new FrameClock())
  const [playing, setPlaying] = useState(false)
  const clip = useMemo(() => buildClip(settings), [settings])
  const damaged = useMemo(() => (lost === null ? NO_DAMAGE : damageOf(clip, lost)), [clip, lost])

  useAnimationLoop(
    playing,
    (elapsed) => clock.advance(elapsed),
    () => {
      setSelected(clock.frame)
      if (clock.finished) setPlaying(false)
    },
  )

  const clear = () => {
    setDecoded([])
    setSelected(null)
    setLost(null)
    setPlaying(false)
  }

  return {
    settings,
    mode,
    clip,
    decoded,
    selected,
    lost,
    damaged,
    losses,
    playing,
    clear,
    configure: (change: Partial<ClipSettings>) => {
      setSettings({ ...settings, ...change })
      clear()
    },
    changeMode: (next: FrameMode) => {
      setMode(next)
      clear()
    },
    /** Decodes a frame, if everything it needs is ready. In the other experiment, spoils it or repairs it. */
    pick: (index: number) => {
      if (playing) return
      setSelected(index)
      if (mode === "damage") {
        const next = lost === index ? null : index
        setLost(next)
        if (next !== null) setLosses([...losses, damageOf(clip, next).size])
      } else if (!decoded.includes(index) && clip[index].needs.every((need) => decoded.includes(need))) {
        setDecoded([...decoded, index])
      }
    },
    play: () => {
      if (playing) return
      clock.restart()
      setSelected(0)
      setPlaying(true)
    },
  }
}
