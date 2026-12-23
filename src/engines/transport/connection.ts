import { INITIAL_SEQUENCE, ONE_WAY_DELAY, SEGMENT_SIZE } from "@/constants/transport"

import { TcpSimulation, type TcpOptions } from "./simulation"

export type ConnectionState = "closed" | "opening" | "open" | "closing" | "finished"

export type ControlMessage = {
  flags: "SYN" | "SYN-ACK" | "ACK" | "FIN" | "FIN-ACK"
  from: "client" | "server"
  seq: number
  /** Next byte expected from the other side. Absent in the first message, when nothing is known yet. */
  ack: number | null
}

/** A message crossing the network. Time is in round trips. */
export type ControlPacket = ControlMessage & { sentAt: number, arrivesAt: number }

const { client, server } = INITIAL_SEQUENCE

/** SYN and FIN take one sequence number each, although they carry no data. */
export const OPENING: readonly ControlMessage[] = [
  { flags: "SYN", from: "client", seq: client, ack: null },
  { flags: "SYN-ACK", from: "server", seq: server, ack: client + 1 },
  { flags: "ACK", from: "client", seq: client + 1, ack: server + 1 },
]

const closing = (bytes: number): readonly ControlMessage[] => {
  const end = client + 1 + bytes
  return [
    { flags: "FIN", from: "client", seq: end, ack: server + 1 },
    { flags: "FIN-ACK", from: "server", seq: server + 1, ack: end + 1 },
    { flags: "ACK", from: "client", seq: end + 1, ack: server + 2 },
  ]
}

/** A whole TCP connection: opening, one file sent from the client to the server, and closing. */
export class TcpConnection {
  state: ConnectionState = "closed"
  /** Round trips spent so far. The clock stops while a step waits for the reader. */
  now = 0
  /** Messages of the opening that already arrived. */
  opened = 0
  control: ControlPacket | null = null
  /** Whether the reader sent every message of the opening, one at a time. */
  openedByHand = false
  readonly transfer: TcpSimulation

  private automatic = false
  private closed = 0

  constructor(options: Partial<TcpOptions> = {}) {
    this.transfer = new TcpSimulation(options)
  }

  /** Whether the next message of the opening can be sent. */
  get waiting() {
    return (this.state === "closed" || this.state === "opening") && this.control === null
  }

  /** Sends the next message of the opening. */
  step() {
    if (!this.waiting) return
    this.state = "opening"
    this.send(OPENING[this.opened])
  }

  /** Sends the rest of the opening without stopping. */
  openAtOnce() {
    this.automatic = true
    this.step()
  }

  advance(elapsed: number) {
    let left = elapsed
    while (left > 0) {
      if (this.control) {
        const step = Math.min(left, this.control.arrivesAt - this.now)
        this.now += step
        left -= step
        if (this.now < this.control.arrivesAt) return
        this.arrive()
      } else if (this.state === "open") {
        // Small steps, so that the closing starts right after the last ACK.
        const step = Math.min(left, 0.01)
        this.transfer.advance(step)
        this.now += step
        left -= step
        if (this.transfer.complete) {
          this.state = "closing"
          this.send(this.closing[0])
        }
      } else return
    }
  }

  snapshot() {
    const { state, now, opened, waiting, openedByHand, control } = this
    return { state, now, opened, waiting, openedByHand, control, transfer: this.transfer.snapshot() }
  }

  private get closing() {
    return closing(this.transfer.size * SEGMENT_SIZE)
  }

  private arrive() {
    // Whole time, so that rounding does not pile up.
    this.now = this.control!.arrivesAt
    this.control = null

    if (this.state === "opening") {
      this.opened++
      if (this.opened === OPENING.length) {
        this.state = "open"
        this.openedByHand = !this.automatic
      } else if (this.automatic) this.send(OPENING[this.opened])
    } else {
      this.closed++
      if (this.closed === this.closing.length) this.state = "finished"
      else this.send(this.closing[this.closed])
    }
  }

  private send(message: ControlMessage) {
    this.control = { ...message, sentAt: this.now, arrivesAt: this.now + ONE_WAY_DELAY }
  }
}

export type ConnectionSnapshot = Readonly<ReturnType<TcpConnection["snapshot"]>>

/** Full segments needed for a file, in kilobytes. */
export const segmentsFor = (kilobytes: number) => Math.ceil((kilobytes * 1000) / SEGMENT_SIZE)
