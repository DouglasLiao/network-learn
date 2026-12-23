import { useState } from "react"

import { MAIL_TIME_ON_SCREEN, type RecipientId } from "@/constants/email"
import { send, START, toggleServer, wait, type MailState, type MailStep, type MailTurn } from "@/engines/email/mail"

import { usePlayback } from "./usePlayback"

export type MailMessage = MailStep & { position: number, duration: number }

/** Sends messages between two mail servers. What a conversation changes only shows once it is over. */
export function useMail() {
  const [{ before, after }, setHistory] = useState({ before: START, after: START })
  const [steps, setSteps] = useState<readonly MailStep[]>([])
  const { playback, playing, current, start } = usePlayback<MailMessage>(true, MAIL_TIME_ON_SCREEN)

  const play = (turn: (state: MailState) => MailTurn) => {
    if (playing) return
    const { state, steps: next } = turn(after)
    setHistory({ before: after, after: state })
    setSteps(next)
    start(next.map((step, position) => ({ ...step, position, duration: 1 })))
  }

  return {
    playback,
    playing,
    current,
    /** Lines said so far in the latest conversation. */
    said: current ? steps.slice(0, current.position + 1) : steps,
    mail: playing ? before : after,
    send: (to: RecipientId) => play((state) => send(state, to)),
    wait: (minutes: number) => play((state) => wait(state, minutes)),
    toggleServer: () => play((state) => ({ state: toggleServer(state), steps: [] })),
  }
}
