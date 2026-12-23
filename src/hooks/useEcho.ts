import { useState } from "react"

import { HOP_TIME_ON_SCREEN, PLACE_IDS, REPLY_TTL, type EchoFieldId } from "@/constants/ping"
import { judgeReply, writeReply, type Changes, type Verdict } from "@/engines/ping/echo"
import type { Leg } from "@/engines/ping/probe"

import { usePlayback } from "./usePlayback"

const WAY_BACK = PLACE_IDS.toReversed()

/** The reader writes the reply to a ping, sends it and sees what the other side makes of it. */
export function useEcho() {
  const [changes, setChanges] = useState<Changes>(new Set())
  const [verdicts, setVerdicts] = useState<readonly Verdict[]>([])
  /** The fields changed again since the last reply was sent. */
  const [edited, setEdited] = useState(true)
  const { playback, playing, current, start } = usePlayback<Leg>(true, HOP_TIME_ON_SCREEN)

  return {
    playback,
    playing,
    current,
    changes,
    reply: writeReply(changes),
    /** Replies already judged. */
    verdicts: playing ? verdicts.slice(0, -1) : verdicts,
    /** What became of the reply on the table, once it got there. */
    verdict: edited || playing ? undefined : verdicts.at(-1),
    choose: (field: EchoFieldId, change: boolean) => {
      if (playing) return
      const next = new Set(changes)
      if (change) next.add(field)
      else next.delete(field)
      setChanges(next)
      setEdited(true)
    },
    send: () => {
      if (playing) return
      const verdict = judgeReply(changes)
      setVerdicts([...verdicts, verdict])
      setEdited(false)
      if (verdict === "to-itself") return start([])
      const kind = changes.has("type") ? "reply" : "echo"
      start(
        WAY_BACK.slice(1).map((to, i) => ({ kind, from: WAY_BACK[i], to, ttl: REPLY_TTL - i, duration: 1, lost: false })),
      )
    },
  }
}
