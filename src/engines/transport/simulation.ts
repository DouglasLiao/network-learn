/**
 * TCP Reno sender and receiver over a lossy link (RFC 5681, with the retransmission timer
 * rules of RFC 6298). Time is measured in round trips and data in segments.
 *
 * Deliberate simplifications: a fixed retransmission timeout and one ACK per segment.
 */

import {
  BASE_TIMEOUT,
  DEFAULT_OPTIONS,
  DUPLICATE_ACK_THRESHOLD,
  EVENT_LIMIT,
  HISTORY_LIMIT,
  INITIAL_SSTHRESH,
  MAX_TIMEOUT,
  ONE_WAY_DELAY,
  TRANSMISSION_TIME,
} from "@/constants/transport"
import { createRandom } from "@/engines/random"

export type Phase = "slow-start" | "congestion-avoidance" | "fast-recovery"

export type Packet = {
  id: number
  kind: "data" | "ack"
  /** Segment number, or the next segment expected by the receiver in an ACK. */
  seq: number
  sentAt: number
  arrivesAt: number
  /** Set when the network drops the packet. */
  lostAt: number | null
  retransmission: boolean
}

export type TcpEvent = {
  id: number
  time: number
  kind: "congestion-avoidance" | "fast-retransmit" | "recovered" | "timeout"
  seq: number
  /** Congestion window right after the event. */
  cwnd: number
  /** Segments outstanding when it happened. */
  inFlight: number
  /** Whether everything in transit had just been lost, rather than single segments. */
  outage: boolean
}

export type Sample = { time: number, cwnd: number, ssthresh: number }

/** Immutable copy of what the interface shows. */
export type TcpSnapshot = Readonly<
  Pick<
    TcpSimulation,
    | "now"
    | "base"
    | "nextSeq"
    | "cwnd"
    | "ssthresh"
    | "phase"
    | "duplicateAcks"
    | "expected"
    | "window"
    | "inFlight"
    | "receiverWindow"
    | "size"
    | "retransmissions"
    | "networkDown"
    | "outage"
  > & { buffered: readonly number[], history: readonly Sample[], events: readonly TcpEvent[] }
>

export type TcpOptions = {
  /** Receiver window, in segments. */
  receiverWindow: number
  /** Probability of dropping each data segment, 0 to 1. */
  lossRate: number
  /** Segments to deliver. */
  size: number
  seed: number
}

export class TcpSimulation {
  now = 0

  // Sender
  /** Oldest segment not yet acknowledged. */
  base = 0
  nextSeq = 0
  cwnd = 1
  ssthresh = INITIAL_SSTHRESH
  phase: Phase = "slow-start"
  duplicateAcks = 0
  /** Last segment resent by the timer. */
  private timedOut: number | null = null

  // Receiver
  /** Next in-order segment; everything before it was delivered to the application. */
  expected = 0
  /** Segments that arrived ahead of a gap. */
  readonly buffered = new Set<number>()

  packets: Packet[] = []
  history: Sample[] = []
  events: TcpEvent[] = []

  receiverWindow: number
  lossRate: number
  readonly size: number
  /** Segments sent more than once, counting every time. */
  retransmissions = 0
  /** While true, whatever is sent gets lost on the way. */
  networkDown = false
  /** From the moment the network goes down until an ACK gets through again. */
  outage = false

  /** One past the highest segment ever sent. */
  private highestSent = 0
  /** After a timeout, duplicate ACKs below this mark come from old data, not new losses. */
  private recoverUntil = 0
  private timeoutAt: number | null = null
  private timeoutDelay = BASE_TIMEOUT
  private linkFreeAt = 0
  private dropNextSegment = false
  private nextId = 0
  private readonly random: () => number

  constructor(options: Partial<TcpOptions> = {}) {
    const { receiverWindow, lossRate, size, seed } = { ...DEFAULT_OPTIONS, ...options }
    this.receiverWindow = receiverWindow
    this.lossRate = lossRate
    this.size = size
    this.random = createRandom(seed)
    this.record()
    this.fillWindow()
  }

  /** Segments the sender may have outstanding. */
  get window() {
    return Math.max(1, Math.min(Math.floor(this.cwnd), this.receiverWindow))
  }

  get inFlight() {
    return this.nextSeq - this.base
  }

  /** Whether the sender knows that everything arrived. */
  get complete() {
    return this.base >= this.size
  }

  snapshot(): TcpSnapshot {
    const { now, base, nextSeq, cwnd, ssthresh, phase, duplicateAcks, expected, window, inFlight, receiverWindow } = this
    return {
      size: this.size,
      retransmissions: this.retransmissions,
      networkDown: this.networkDown,
      outage: this.outage,
      now,
      base,
      nextSeq,
      cwnd,
      ssthresh,
      phase,
      duplicateAcks,
      expected,
      window,
      inFlight,
      receiverWindow,
      buffered: [...this.buffered],
      history: [...this.history],
      events: [...this.events],
    }
  }

  /** The next data segment to leave the sender will be lost. */
  loseNextSegment() {
    this.dropNextSegment = true
  }

  /** Everything crossing the network is lost, and so is whatever is sent until it comes back. */
  takeNetworkDown() {
    for (const packet of this.packets) packet.lostAt ??= this.now
    this.networkDown = true
    this.outage = true
  }

  bringNetworkBack() {
    this.networkDown = false
  }

  /** Processes arrivals and timeouts in order, so results do not depend on the step size. */
  advance(elapsed: number) {
    const end = this.now + elapsed
    for (;;) {
      const packet = this.packets.reduce<Packet | null>(
        (first, candidate) => (!first || candidate.arrivesAt < first.arrivesAt ? candidate : first),
        null,
      )
      const arrival = packet?.arrivesAt ?? Infinity
      const timeout = this.timeoutAt ?? Infinity
      const next = Math.min(arrival, timeout)
      if (next > end) break

      this.now = next
      if (packet && arrival <= timeout) this.arrive(packet)
      else this.handleTimeout()
      this.fillWindow()
    }
    this.now = end
  }

  private arrive(packet: Packet) {
    this.packets = this.packets.filter(({ id }) => id !== packet.id)
    if (packet.lostAt !== null) return
    if (packet.kind === "ack") this.handleAck(packet.seq)
    else this.receive(packet.seq)
  }

  private receive(seq: number) {
    if (seq >= this.expected) this.buffered.add(seq)
    while (this.buffered.delete(this.expected)) this.expected++
    this.transmit("ack", this.expected, this.now, false, false)
  }

  private handleAck(ack: number) {
    if (ack > this.base) this.handleNewAck(ack)
    else if (ack === this.base && this.inFlight > 0) this.handleDuplicateAck()
  }

  private handleNewAck(ack: number) {
    this.base = ack
    // After a timeout the receiver may already hold segments past the resent one.
    this.nextSeq = Math.max(this.nextSeq, ack)
    this.duplicateAcks = 0
    this.outage = false
    this.timeoutDelay = BASE_TIMEOUT
    this.timeoutAt = this.inFlight > 0 ? this.now + this.timeoutDelay : null

    if (this.phase === "fast-recovery") {
      this.cwnd = this.ssthresh
      this.phase = "congestion-avoidance"
      this.log("recovered", ack)
    } else if (this.phase === "slow-start") {
      this.cwnd += 1
      if (this.cwnd >= this.ssthresh) {
        this.phase = "congestion-avoidance"
        this.log("congestion-avoidance", ack)
      }
    } else {
      this.cwnd += 1 / this.cwnd
    }
    this.record()
  }

  private handleDuplicateAck() {
    this.duplicateAcks++
    if (this.phase === "fast-recovery") {
      // Each duplicate means one more segment left the network.
      this.cwnd += 1
      this.record()
    } else if (this.duplicateAcks === DUPLICATE_ACK_THRESHOLD && this.base >= this.recoverUntil) {
      this.ssthresh = Math.max(this.inFlight / 2, 2)
      this.cwnd = this.ssthresh + DUPLICATE_ACK_THRESHOLD
      this.phase = "fast-recovery"
      this.sendSegment(this.base)
      this.log("fast-retransmit", this.base)
      this.record()
    }
  }

  private handleTimeout() {
    // Only the first timeout of a segment is news about the network (RFC 5681, section 3.1).
    if (this.timedOut !== this.base) this.ssthresh = Math.max(this.inFlight / 2, 2)
    this.timedOut = this.base
    this.cwnd = 1
    this.phase = "slow-start"
    this.duplicateAcks = 0
    this.recoverUntil = this.highestSent
    this.timeoutDelay = Math.min(this.timeoutDelay * 2, MAX_TIMEOUT)
    this.timeoutAt = null
    this.log("timeout", this.base)
    // Resend from the first gap, as the window allows.
    this.nextSeq = this.base
    this.record()
  }

  private fillWindow() {
    while (this.inFlight < this.window && this.nextSeq < this.size) this.sendSegment(this.nextSeq++)
  }

  private sendSegment(seq: number) {
    const lost = this.dropNextSegment || this.random() < this.lossRate
    this.dropNextSegment = false
    const departure = Math.max(this.now, this.linkFreeAt)
    this.linkFreeAt = departure + TRANSMISSION_TIME
    const retransmission = seq < this.highestSent
    if (retransmission) this.retransmissions++
    this.transmit("data", seq, departure, lost, retransmission)
    this.highestSent = Math.max(this.highestSent, seq + 1)
    this.timeoutAt ??= this.now + this.timeoutDelay
  }

  private transmit(kind: Packet["kind"], seq: number, sentAt: number, lost: boolean, retransmission: boolean) {
    this.packets.push({
      id: this.nextId++,
      kind,
      seq,
      sentAt,
      arrivesAt: sentAt + ONE_WAY_DELAY,
      lostAt: lost || this.networkDown ? sentAt + ONE_WAY_DELAY / 2 : null,
      retransmission,
    })
  }

  private record() {
    this.history.push({ time: this.now, cwnd: this.cwnd, ssthresh: this.ssthresh })
    if (this.history.length > HISTORY_LIMIT) this.history.shift()
  }

  private log(kind: TcpEvent["kind"], seq: number) {
    this.events.push({
      id: this.nextId++,
      time: this.now,
      kind,
      seq,
      cwnd: this.cwnd,
      inFlight: this.inFlight,
      outage: this.outage,
    })
    if (this.events.length > EVENT_LIMIT) this.events.shift()
  }
}
