import { useState } from "react"

import { COPY_START, type CopyServerId, type Health } from "@/constants/video"
import { CopyClock, deliver, NO_COPIES, stepAt, type CopyRequest, type Delivery } from "@/engines/video/copies"

import { useAnimationLoop } from "./useAnimationLoop"

/** Watches films delivered by a CDN. What each request leaves in the servers changes the next one. */
export function useCopies() {
  const [request, setRequest] = useState<CopyRequest>(COPY_START)
  const [clock] = useState(() => new CopyClock())
  const [copies, setCopies] = useState(NO_COPIES)
  const [delivery, setDelivery] = useState<Delivery | null>(null)
  const [running, setRunning] = useState(false)
  const [now, setNow] = useState(0)
  const [history, setHistory] = useState<readonly Delivery[]>([])

  useAnimationLoop(
    running,
    (elapsed) => clock.advance(elapsed),
    () => {
      setNow(clock.now)
      if (!delivery || stepAt(delivery, clock.now)) return
      setRunning(false)
      setCopies(delivery.copies)
      setHistory([...history, delivery])
    },
  )

  /** Another request takes the latest one off the scene, but not off the table. */
  const configure = (change: Partial<CopyRequest>) => {
    if (running) return
    setRequest({ ...request, ...change })
    setDelivery(null)
  }

  return {
    request,
    clock,
    copies,
    delivery,
    running,
    now,
    history,
    configure,
    setHealth: (server: CopyServerId, health: Health) => configure({ health: { ...request.health, [server]: health } }),
    watch: () => {
      if (running) return
      clock.restart()
      setNow(0)
      setDelivery(deliver(copies, request))
      setRunning(true)
    },
  }
}
