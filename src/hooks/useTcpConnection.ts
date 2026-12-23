import { useState } from "react"

import { INITIAL_FILE_SIZE, ROUND_TRIPS_PER_SECOND } from "@/constants/transport"
import { segmentsFor, TcpConnection } from "@/engines/transport/connection"

import { useAnimationLoop } from "./useAnimationLoop"

const connect = (fileSize: number, options: { receiverWindow?: number, lossRate?: number } = {}) =>
  new TcpConnection({ ...options, size: segmentsFor(fileSize) })

/** One connection at a time. Restarting or choosing another file begins a new one, with the same settings. */
export function useTcpConnection({ playing, speed }: { playing: boolean, speed: number }) {
  const [fileSize, setFileSize] = useState(INITIAL_FILE_SIZE)
  const [connection, setConnection] = useState(() => connect(fileSize))
  const [snapshot, setSnapshot] = useState(() => connection.snapshot())

  useAnimationLoop(
    playing,
    (elapsed) => connection.advance(elapsed * ROUND_TRIPS_PER_SECOND * speed),
    () => setSnapshot(connection.snapshot()),
  )

  /** Runs an action on the connection and shows its effect at once, even while paused. */
  const act = (action: (current: TcpConnection) => void) => {
    action(connection)
    setSnapshot(connection.snapshot())
  }

  const configure = (options: { receiverWindow?: number, lossRate?: number }) =>
    act(({ transfer }) => Object.assign(transfer, options))

  const restart = (size = fileSize) => {
    const { receiverWindow, lossRate } = connection.transfer
    const next = connect(size, { receiverWindow, lossRate })
    setFileSize(size)
    setConnection(next)
    setSnapshot(next.snapshot())
  }

  return { connection, snapshot, fileSize, act, configure, restart }
}
