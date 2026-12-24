import { useState } from "react"

import {
  AIR_TIME_ON_SCREEN,
  SHARED_PASSWORD,
  TRAFFIC,
  type ProtectionId,
  type TrafficId,
  type WiretapPlace,
} from "@/constants/wifi"
import { createRandom } from "@/engines/random"
import { readRecording, record, type Recording } from "@/engines/wifi/wiretap"

import { usePlayback } from "./usePlayback"

/** What a message is, whose name the lab writes. */
export type WiretapMessage =
  | "key"
  | TrafficId
  | "joinRequest"
  | "joinResponse"
  | "bankRequest"
  | "certificate"
  | "secret"
  | "encrypted"
  | "page"
export type WiretapStep = Readonly<{
  from: WiretapPlace
  to: WiretapPlace
  tone: "key" | "data" | "stolen"
  message: WiretapMessage
  duration: number
}>
type Settings = Readonly<{ protection: ProtectionId, heard: boolean }>

const SEED = 11

const JOINING: readonly WiretapStep[] = [
  { from: "router", to: "laptop", tone: "key", message: "key", duration: 1 },
  { from: "laptop", to: "router", tone: "key", message: "key", duration: 1 },
]
const USING: readonly WiretapStep[] = TRAFFIC.map((id) => ({
  from: "laptop",
  to: "router",
  tone: "data",
  message: id,
  duration: 1,
}))

/** Uses a network while someone records it, who may learn the password later. */
export function useRecording(active: boolean) {
  const [random] = useState(() => createRandom(SEED))
  const [settings, setSettings] = useState<Settings>({ protection: "wpa2", heard: true })
  const [recording, setRecording] = useState<Recording | null>(null)
  const [leaked, setLeaked] = useState(false)
  const { playback, playing, current, start } = usePlayback<WiretapStep>(active, AIR_TIME_ON_SCREEN)
  const done = recording !== null && !playing

  return {
    playback,
    playing,
    current,
    settings,
    leaked,
    /** What Eva reads of each frame, once she has them all. */
    read: done ? readRecording(recording, leaked ? SHARED_PASSWORD : null) : null,
    /** How many frames she already has. */
    recorded: done ? TRAFFIC.length : current?.tone === "data" ? USING.indexOf(current) : 0,
    /** Whatever changes, the old recording no longer matches. */
    configure: (change: Partial<Settings>) => {
      if (playing) return
      setSettings({ ...settings, ...change })
      setRecording(null)
      setLeaked(false)
    },
    /** Sends one text for each item of the traffic. */
    use: (texts: readonly string[]) => {
      if (playing) return
      setRecording(record(settings.protection, SHARED_PASSWORD, settings.heard, texts, random))
      setLeaked(false)
      start([...(settings.protection === "open" ? [] : JOINING), ...USING])
    },
    leak: () => {
      if (done) setLeaked(true)
    },
  }
}
