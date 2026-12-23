import {
  LINK_DELAYS,
  LOSSY_LINK,
  MAX_JITTER,
  PLACE_IDS,
  REPLY_TTL,
  SILENT_ROUTER,
  type MessageKind,
  type PlaceId,
  type TargetId,
} from "@/constants/ping"

export type Probe = Readonly<{
  target: TargetId
  ttl: number
  /** An echo request, or a connection to port 443. */
  method: "echo" | "tcp"
}>

/** One message crossing one link. */
export type Leg = {
  kind: MessageKind
  from: PlaceId
  to: PlaceId
  ttl: number
  /** Milliseconds. */
  duration: number
  /** The link dropped it halfway. */
  lost: boolean
}

export type Outcome =
  | { result: "answered", from: PlaceId, time: number, ttl: number }
  | { result: "exceeded", from: PlaceId, time: number }
  | { result: "unreachable", from: PlaceId, time: number }
  /** Nobody said anything: neither the target nor a router. */
  | { result: "silence" }

const SERVER = PLACE_IDS.length - 1

/**
 * Sends one packet to the target and tells what comes back. `random` gives values from 0 to 1, and `loss` is the
 * share of packets dropped by the lossy link.
 */
export function sendProbe({ target, ttl, method }: Probe, loss: number, random: () => number) {
  const legs: Leg[] = []
  let time = 0

  /** Carries a message between two places. Returns where it stopped and with which time to live. */
  const carry = (kind: MessageKind, start: number, end: number, initialTtl: number) => {
    const step = Math.sign(end - start)
    let left = initialTtl
    for (let place = start; place !== end; place += step) {
      // Every router on the way takes one before forwarding.
      if (place !== start && --left === 0) return { place, left, lost: false }
      const link = Math.min(place, place + step)
      const lost = link === LOSSY_LINK && random() < loss
      legs.push({ kind, from: PLACE_IDS[place], to: PLACE_IDS[place + step], ttl: left, duration: LINK_DELAYS[link], lost })
      time += LINK_DELAYS[link]
      if (lost) return { place, left, lost }
    }
    return { place: end, left, lost: false }
  }

  /** Brings an answer back to the client. */
  const answer = (kind: MessageKind, from: number) => {
    const { lost, left } = carry(kind, from, 0, REPLY_TTL)
    time += Math.round(random() * MAX_JITTER)
    return { lost, ttl: left, time, from: PLACE_IDS[from] }
  }

  const finish = (): Outcome => {
    // The router next to the server is the one that finds out that nobody has the address.
    const end = target === "nobody" ? SERVER - 1 : SERVER
    const { place, left, lost } = carry(method === "echo" ? "echo" : "syn", 0, end, ttl)
    if (lost) return { result: "silence" }

    const expired = left === 0 || (place === SERVER - 1 && left === 1)
    if (expired && place < SERVER) {
      if (PLACE_IDS[place] === SILENT_ROUTER) return { result: "silence" }
      const warning = answer("exceeded", place)
      return warning.lost ? { result: "silence" } : { result: "exceeded", from: warning.from, time: warning.time }
    }
    if (target === "nobody") {
      const warning = answer("unreachable", place)
      return warning.lost ? { result: "silence" } : { result: "unreachable", from: warning.from, time: warning.time }
    }
    if (target === "quiet" && method === "echo") return { result: "silence" }

    const reply = answer(method === "echo" ? "reply" : "syn-ack", SERVER)
    return reply.lost
      ? { result: "silence" }
      : { result: "answered", from: reply.from, time: reply.time, ttl: reply.ttl }
  }

  const outcome = finish()
  return { legs, outcome }
}

/** What ping prints at the end. */
export function summarize(outcomes: readonly Outcome[]) {
  const times = outcomes.flatMap((outcome) => (outcome.result === "answered" ? [outcome.time] : []))
  const sent = outcomes.length
  return {
    sent,
    received: times.length,
    /** Percentage. */
    loss: sent === 0 ? 0 : Math.round((1 - times.length / sent) * 100),
    average: times.length === 0 ? null : Math.round(times.reduce((sum, time) => sum + time, 0) / times.length),
  }
}
