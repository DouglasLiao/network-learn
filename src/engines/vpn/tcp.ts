import { TCP_RULES } from "@/constants/vpn"

const { firstWindow, receiverWindow, duplicateAcks, minTimeout, maxTimeout, clockTick } = TCP_RULES

/** Things that happen in order, each one possibly scheduling others. */
export class Agenda {
  now = 0
  private events: { time: number, run: () => void }[] = []

  at(time: number, run: () => void) {
    const place = this.events.findLastIndex((event) => event.time <= time)
    this.events.splice(place + 1, 0, { time, run })
  }

  runUntil(isOver: () => boolean) {
    while (!isOver()) {
      const event = this.events.shift()
      if (!event) return
      this.now = event.time
      event.run()
    }
  }
}

/**
 * Sending side of a TCP connection: slow start, congestion avoidance and fast recovery with one resend for each gap
 * (RFC 5681 and 6582), and a timer that follows the round trips and doubles when it fires (RFC 6298).
 */
export class TcpSender {
  timeouts = 0

  /** Oldest segment not yet acknowledged, the next one to send, and one past the highest ever sent. */
  private base = 0
  private next = 0
  private highest = 0

  private window = firstWindow
  private threshold = Infinity
  private duplicates = 0
  private recovering = false
  /** Duplicates of what was sent before this mark do not mean a new loss. */
  private recoverUntil = -1
  /** Last segment resent by the timer. */
  private timedOut: number | null = null

  private timeout = minTimeout
  private smoothed: number | null = null
  private variation = 0
  /** Changes whenever the timer is set or stopped, so that older settings are ignored. */
  private timer = 0
  private timing = false
  /** When each segment left, only for the ones sent once (Karn's rule). */
  private readonly sentAt = new Map<number, number>()

  constructor(
    private readonly agenda: Agenda,
    /** Segments that the application has written so far. */
    private readonly written: () => number,
    private readonly transmit: (seq: number, again: boolean) => void,
  ) {}

  /** Sends what the window allows. */
  pump() {
    while (this.next < this.written() && this.next - this.base < Math.min(Math.floor(this.window), receiverWindow)) {
      this.send(this.next++)
    }
  }

  acknowledge(ack: number) {
    if (ack > this.base) this.advance(ack)
    else if (ack === this.base && this.next > this.base) this.repeat()
    this.pump()
  }

  private advance(ack: number) {
    const arrived = ack - this.base
    this.measure(ack - 1)
    this.base = ack
    this.next = Math.max(this.next, ack)

    if (this.recovering && ack < this.recoverUntil) {
      // There is another gap: resend it at once.
      this.window = Math.max(1, this.window - arrived + 1)
      this.send(ack)
    } else if (this.recovering) {
      this.recovering = false
      this.window = this.threshold
      this.duplicates = 0
    } else {
      this.duplicates = 0
      this.window += this.window < this.threshold ? 1 : 1 / this.window
    }
    this.stopTimer()
    if (this.next > this.base) this.startTimer()
  }

  private repeat() {
    this.duplicates++
    if (this.recovering) this.window++
    else if (this.duplicates === duplicateAcks && this.base > this.recoverUntil) {
      this.recovering = true
      this.shrink()
      this.recoverUntil = this.highest
      this.window = this.threshold + duplicateAcks
      this.send(this.base)
    }
  }

  private expire() {
    this.timeouts++
    this.recovering = false
    this.duplicates = 0
    // Only the first timeout of a segment is news about the network (RFC 5681, section 3.1).
    if (this.timedOut !== this.base) this.shrink()
    this.timedOut = this.base
    this.recoverUntil = this.highest
    this.window = 1
    this.timing = false
    this.timeout = Math.min(this.timeout * 2, maxTimeout)
    // Resends from the first gap on, as the window opens.
    this.next = this.base
    this.pump()
  }

  private shrink() {
    this.threshold = Math.max((this.next - this.base) / 2, 2)
  }

  private send(seq: number) {
    const again = seq < this.highest
    if (again) this.sentAt.delete(seq)
    else this.sentAt.set(seq, this.agenda.now)
    this.highest = Math.max(this.highest, seq + 1)
    this.transmit(seq, again)
    if (!this.timing) this.startTimer()
  }

  private measure(seq: number) {
    const sent = this.sentAt.get(seq)
    if (sent === undefined) return
    const trip = this.agenda.now - sent
    if (this.smoothed === null) {
      this.smoothed = trip
      this.variation = trip / 2
    } else {
      this.variation = 0.75 * this.variation + 0.25 * Math.abs(this.smoothed - trip)
      this.smoothed = 0.875 * this.smoothed + 0.125 * trip
    }
    this.timeout = Math.max(minTimeout, this.smoothed + Math.max(clockTick, 4 * this.variation))
  }

  private startTimer() {
    const timer = ++this.timer
    this.timing = true
    this.agenda.at(this.agenda.now + this.timeout, () => {
      if (this.timing && timer === this.timer) this.expire()
    })
  }

  private stopTimer() {
    this.timing = false
    this.timer++
  }
}

/** Receiving side: keeps what comes early and lets go of everything in order. */
export class TcpReceiver<Piece> {
  /** Next segment to let go of, which is also what the acknowledgments ask for. */
  expected = 0
  private readonly early = new Map<number, Piece>()

  /** Returns the pieces freed by this one, or null if it had already come. */
  receive(seq: number, piece: Piece): readonly Piece[] | null {
    if (seq < this.expected || this.early.has(seq)) return null
    this.early.set(seq, piece)
    const freed: Piece[] = []
    for (let next = this.early.get(this.expected); next !== undefined; next = this.early.get(this.expected)) {
      this.early.delete(this.expected++)
      freed.push(next)
    }
    return freed
  }
}
