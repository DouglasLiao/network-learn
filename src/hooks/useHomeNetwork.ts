import { useState } from "react"

import { AIR_TIME_ON_SCREEN, type DeviceId } from "@/constants/wifi"
import { connect, disconnect, isSelfAssigned, START, wait, withPool, type DhcpMessage } from "@/engines/wifi/dhcp"

import { usePlayback } from "./usePlayback"

export type AirMessage = DhcpMessage & { position: number, duration: number }

/** Lends addresses to the devices of a house. What a conversation changes only shows once it is over. */
export function useHomeNetwork() {
  const [{ before, after }, setHistory] = useState({ before: START, after: START })
  /** The latest conversation, and whose it is. */
  const [talk, setTalk] = useState<{ device: DeviceId, messages: readonly DhcpMessage[] } | null>(null)
  /** Devices that once found no address left, and whether one of them has got one since. */
  const [stranded, setStranded] = useState<readonly DeviceId[]>([])
  const [rescued, setRescued] = useState(false)
  const { playback, playing, current, start } = usePlayback<AirMessage>(true, AIR_TIME_ON_SCREEN)

  /** Changes without a conversation. */
  const jump = (state: typeof after) => {
    if (playing) return
    setHistory({ before: state, after: state })
    setTalk(null)
  }

  return {
    playback,
    playing,
    current,
    talk,
    home: playing ? before : after,
    rescued: rescued && !playing,
    connect: (device: DeviceId) => {
      if (playing) return
      const { state, messages } = connect(after, device)
      setHistory({ before: after, after: state })
      setTalk({ device, messages })
      if (isSelfAssigned(state.online[device])) setStranded([...stranded, device])
      else if (stranded.includes(device)) setRescued(true)
      start(messages.map((message, position) => ({ ...message, position, duration: 1 })))
    },
    disconnect: (device: DeviceId) => jump(disconnect(after, device)),
    wait: () => jump(wait(after)),
    resize: (pool: number) => jump(withPool(pool)),
  }
}
