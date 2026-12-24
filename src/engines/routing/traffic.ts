import { INITIAL_TTL, LOST_VISIBLE_FOR, PROBE_INTERVAL, SEND_INTERVAL } from "@/constants/routing"

/** Why an ICMP message is sent back: the time to live ran out, there was no route, or a probe arrived. */
export type Reason = "expired" | "unreachable" | "arrived"

export type TrafficPacket = {
  id: number
  kind: "data" | "probe" | "icmp"
  from: string
  to: string
  /** Fraction of the link already crossed. */
  progress: number
  ttl: number
  /** Seconds since it was dropped, or null while alive. */
  lostFor: number | null
  trail: string[]
  /** Time to live that the traceroute gave to the probe, also carried by the answer to it. */
  probe: number | null
  /** Only in ICMP messages: the way back and what they say. */
  answer: { path: readonly string[], reason: Reason } | null
}

export type TraceHop = {
  ttl: number
  /** Who answered, or null while nobody did. */
  router: string | null
  result: "waiting" | "lost" | Reason
}

export type Trace = { hops: readonly TraceHop[], done: boolean }

export type TrafficEvent = { kind: "delivered" | "lost" | Exclude<Reason, "arrived">, at: string }

type TrafficOptions = {
  source: string
  destination: string
  /** Table lookup made by a node at the moment a packet reaches it. */
  nextHop: (at: string) => string | null
  /** Whether two neighbors can still talk. Tables avoid broken links, but the way back of an ICMP message is fixed. */
  isUp: (from: string, to: string) => boolean
  /** Seconds to cross a link. */
  travelTime: (from: string, to: string) => number
}

/** Way back without the detours of a loop. */
function wayBack(trail: readonly string[]) {
  const path: string[] = []
  for (const node of trail) {
    const seen = path.indexOf(node)
    if (seen >= 0) path.length = seen
    path.push(node)
  }
  return path.reverse()
}

/**
 * Packets forwarded hop by hop. No packet carries its route: each node decides with the table
 * it has when the packet arrives, so traffic already in transit follows a route change.
 *
 * Deliberate simplification: ICMP messages return along the path of the packet that caused them.
 */
export class TrafficSimulation {
  packets: TrafficPacket[] = []
  delivered = 0
  /** Everything dropped, whatever the reason, except probes and ICMP messages. */
  lost = 0
  /** Packets dropped because their time to live ran out. */
  expired = 0
  lastEvent: TrafficEvent | null = null
  trace: Trace | null = null
  /** Grows whenever something worth showing happens. */
  changes = 0

  private readonly options: TrafficOptions
  private untilNextSend = 0
  private nextProbe = 1
  private nextId = 0

  constructor(options: TrafficOptions) {
    this.options = options
  }

  advance(elapsed: number) {
    this.untilNextSend -= elapsed
    if (this.untilNextSend <= 0) this.sendNext()
    // Answers created on the way are pushed to the list and move from the next call on.
    for (const packet of [...this.packets]) this.move(packet, elapsed)
    this.packets = this.packets.filter(
      ({ progress, lostFor }) => progress < 1 && (lostFor === null || lostFor < LOST_VISIBLE_FOR),
    )
  }

  /** Seconds until the oldest packet reaches a node, sending one first if there is none. */
  timeToNextNode() {
    const alive = () => this.packets.find(({ lostFor }) => lostFor === null)
    if (!alive()) this.sendNext()
    const packet = alive()
    return packet ? this.timeLeft(packet) : SEND_INTERVAL
  }

  /** Drops whatever is crossing a link that just went down. */
  cut(a: string, b: string) {
    for (const packet of this.packets) {
      if ((packet.from === a && packet.to === b) || (packet.from === b && packet.to === a)) {
        this.drop(packet, "lost", packet.from)
      }
    }
  }

  /** Sends probes with time to live 1, 2, 3 and so on, in place of the normal traffic. */
  startTrace() {
    this.packets = []
    this.trace = { hops: [], done: false }
    this.nextProbe = 1
    this.untilNextSend = 0
    this.changes++
  }

  closeTrace() {
    this.packets = this.packets.filter(({ probe }) => probe === null)
    this.trace = null
    this.changes++
  }

  private get tracing() {
    return this.trace !== null && !this.trace.done
  }

  private sendNext() {
    this.untilNextSend = this.tracing ? PROBE_INTERVAL : SEND_INTERVAL
    if (!this.trace || this.trace.done) return this.send("data", INITIAL_TTL)
    if (this.nextProbe > INITIAL_TTL) return
    const ttl = this.nextProbe++
    this.trace = { ...this.trace, hops: [...this.trace.hops, { ttl, router: null, result: "waiting" }] }
    this.changes++
    this.send("probe", ttl)
  }

  private send(kind: "data" | "probe", ttl: number) {
    const { source, nextHop } = this.options
    const to = nextHop(source)
    if (to === null) return
    this.packets.push({
      id: this.nextId++,
      kind,
      from: source,
      to,
      progress: 0,
      ttl,
      lostFor: null,
      trail: [source],
      probe: kind === "probe" ? ttl : null,
      answer: null,
    })
  }

  private timeLeft({ from, to, progress }: TrafficPacket) {
    return (1 - progress) * this.options.travelTime(from, to)
  }

  private drop(packet: TrafficPacket, kind: "lost" | "expired" | "unreachable", at: string) {
    if (packet.lostFor !== null) return
    packet.lostFor = 0
    this.changes++
    if (packet.kind === "data") {
      this.lost++
      if (kind === "expired") this.expired++
      this.lastEvent = { kind, at }
    }
    if (kind === "lost") this.resolveProbe(packet.probe, null, "lost")
    else this.answer(packet, kind)
  }

  private answer({ trail, probe }: TrafficPacket, reason: Reason) {
    const path = wayBack(trail)
    this.packets.push({
      id: this.nextId++,
      kind: "icmp",
      from: path[0],
      to: path[1],
      progress: 0,
      ttl: INITIAL_TTL,
      lostFor: null,
      trail: [path[0]],
      probe,
      answer: { path, reason },
    })
  }

  private resolveProbe(ttl: number | null, router: string | null, result: TraceHop["result"]) {
    if (!this.trace || ttl === null) return
    let hops = this.trace.hops.map((hop) => (hop.ttl === ttl ? { ttl, router, result } : hop))
    // Nothing past this point can say anything new.
    const isEnd = result === "arrived" || result === "unreachable"
    if (isEnd) {
      hops = hops.filter((hop) => hop.ttl <= ttl)
      this.nextProbe = INITIAL_TTL + 1
      for (const packet of this.packets) if (packet.probe !== null && packet.probe > ttl) packet.progress = 1
    }
    const sentAll = this.nextProbe > INITIAL_TTL
    this.trace = { hops, done: sentAll && hops.every((hop) => hop.result !== "waiting") }
    this.changes++
  }

  private move(packet: TrafficPacket, elapsed: number) {
    if (packet.lostFor !== null) {
      packet.lostFor += elapsed
      return
    }
    let remaining = elapsed
    while (remaining > 0 && packet.progress < 1) {
      const needed = this.timeLeft(packet)
      if (remaining < needed) {
        packet.progress += remaining / this.options.travelTime(packet.from, packet.to)
        return
      }
      remaining -= needed
      packet.progress = 1
      packet.trail.push(packet.to)

      const next = packet.answer ? this.returnTo(packet, packet.answer) : this.forward(packet)
      if (next === null) return
      packet.from = packet.to
      packet.to = next
      packet.progress = 0
    }
  }

  /** Next stop of an ICMP message, or null once the sender got it. */
  private returnTo(packet: TrafficPacket, { path, reason }: NonNullable<TrafficPacket["answer"]>) {
    const { to, probe } = packet
    const next = path[path.indexOf(to) + 1]
    if (next !== undefined) {
      if (this.options.isUp(to, next)) return next
      packet.progress = DROPPED_AT
      this.drop(packet, "lost", to)
      return null
    }
    this.resolveProbe(probe, path[0], reason)
    return null
  }

  /** What a node does with a packet that just arrived. Null when it goes no further. */
  private forward(packet: TrafficPacket) {
    const at = packet.to
    if (at === this.options.destination) {
      this.changes++
      if (packet.kind === "probe") {
        this.answer(packet, "arrived")
      } else {
        this.delivered++
        this.lastEvent = { kind: "delivered", at }
      }
      return null
    }
    packet.ttl--
    const next = packet.ttl > 0 ? this.options.nextHop(at) : null
    if (next !== null) return next
    // Still visible while it falls.
    packet.progress = DROPPED_AT
    this.drop(packet, packet.ttl > 0 ? "unreachable" : "expired", at)
    return null
  }
}

/** Just short of the node, so that a dropped packet is not taken for one that arrived. */
const DROPPED_AT = 0.999
