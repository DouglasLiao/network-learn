import { useState } from "react"

import { INITIAL_CAESAR_KEY } from "@/constants/security"
import { seal, type CipherId, type Envelope } from "@/engines/security/ciphers"
import { Delivery } from "@/engines/security/delivery"

import { useAnimationLoop } from "./useAnimationLoop"

const NOWHERE = { arrived: false, copied: false }

/** Alice's message: how she closes it, where it is and what Bob and Eve did with it. */
export function useCourier(active: boolean, firstMessage: string) {
  const [delivery] = useState(() => new Delivery())
  const [draft, setDraft] = useState({
    message: firstMessage,
    cipher: "caesar" as CipherId,
    caesarKey: INITIAL_CAESAR_KEY,
  })
  const [envelope, setEnvelope] = useState<Envelope | null>(null)
  const [place, setPlace] = useState(NOWHERE)
  const [opened, setOpened] = useState(false)
  /** Key that the reader pointed out among Eve's attempts. */
  const [guess, setGuess] = useState<number | null>(null)

  useAnimationLoop(
    active,
    (elapsed) => delivery.advance(elapsed),
    () => {
      const { arrived, copied } = delivery
      setPlace((current) => (current.arrived === arrived && current.copied === copied ? current : { arrived, copied }))
    },
  )

  const start = (next: Envelope | null) => {
    if (next) delivery.send()
    else delivery.cancel()
    setEnvelope(next)
    setPlace(NOWHERE)
    setOpened(false)
    setGuess(null)
  }

  return {
    delivery,
    ...draft,
    envelope,
    ...place,
    opened,
    guess,
    setGuess,
    /** What was already sent no longer matches a new draft, so it leaves the scene. */
    change: (next: Partial<typeof draft>) => {
      setDraft({ ...draft, ...next })
      start(null)
    },
    send: () => start(seal(draft.message, draft.cipher, draft.caesarKey)),
    intercept: () => delivery.intercept(),
    open: () => setOpened(true),
  }
}

export type Courier = ReturnType<typeof useCourier>
