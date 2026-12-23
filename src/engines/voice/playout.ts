import {
  BASE_DELAY,
  DELAY_LIMITS,
  HEARD_LIMITS,
  PACKET_COUNT,
  PACKET_TIME,
  RESEND_DELAY,
  VOICE_RATE,
  VOICE_SEED,
  type Fate,
  type VoiceMode,
} from "@/constants/voice"
import { createRandom } from "@/engines/random"

export type VoiceSettings = Readonly<{
  mode: VoiceMode
  /** Most that the network adds to the trip of a packet. */
  jitter: number
  /** Percent of the packets lost. */
  loss: number
  /** Time that the receiver holds each packet before playing it. */
  wait: number
}>

/** Moments are milliseconds since the start of the speech. */
export type VoicePacket = Readonly<{
  index: number
  sent: number
  /** When its own trip ends, or would end if it had not been lost. */
  arrives: number
  /** Whether the first trip failed. */
  dropped: boolean
  /** When the sound can be used, from whatever source. Null if never. */
  ready: number | null
  /** When its turn to be heard comes, whether it is there or not. */
  plays: number
  fate: Fate
}>

/** The same draws serve every setting, so that changing one of them changes nothing else. */
const DRAWS = (() => {
  const random = createRandom(VOICE_SEED)
  return Array.from({ length: PACKET_COUNT }, () => ({ luck: random(), delay: random() }))
})()

/** What happens to each piece of two seconds of speech. */
export function simulate({ mode, jitter, loss, wait }: VoiceSettings): readonly VoicePacket[] {
  const trips = DRAWS.map(({ luck, delay }, index) => {
    const sent = index * PACKET_TIME
    return { index, sent, arrives: sent + BASE_DELAY + delay * jitter, dropped: luck * 100 < loss }
  })

  /** In the way of TCP, a packet is only delivered after all the ones before it. */
  let delivered = 0
  return trips.map((trip, i) => {
    const plays = trip.sent + BASE_DELAY + wait
    const own = trip.dropped ? null : trip.arrives

    if (mode === "resend") {
      delivered = Math.max(delivered, trip.arrives + (trip.dropped ? RESEND_DELAY : 0))
      return { ...trip, ready: delivered, plays, fate: delivered <= plays ? "heard" : "late" }
    }

    const next = trips[i + 1]
    const copy = mode === "copy" && next && !next.dropped ? next.arrives : null
    if (own !== null && own <= plays) return { ...trip, ready: own, plays, fate: "heard" }
    if (copy !== null && copy <= plays) return { ...trip, ready: copy, plays, fate: "recovered" }
    return { ...trip, ready: own, plays, fate: own === null ? "lost" : "late" }
  })
}

export type Rating = "good" | "bearable" | "bad"

export function summarize(packets: readonly VoicePacket[], { wait }: VoiceSettings) {
  const count = (fate: Fate) => packets.filter((packet) => packet.fate === fate).length
  const heard = ((count("heard") + count("recovered")) / packets.length) * 100
  /** From the mouth to the ear: filling the packet, the trip and the wait. */
  const delay = PACKET_TIME + BASE_DELAY + wait
  const reaches = (limit: "good" | "bearable") => heard >= HEARD_LIMITS[limit] && delay <= DELAY_LIMITS[limit]
  const rating: Rating = reaches("good") ? "good" : reaches("bearable") ? "bearable" : "bad"
  return { heard, delay, rating, count }
}

/** Moment of the simulation being shown. */
export class VoiceClock {
  now = 0

  restart() {
    this.now = 0
  }

  /** Takes seconds of real time. */
  advance(elapsed: number) {
    this.now += elapsed * VOICE_RATE
  }
}

/** The run ends once the last piece was heard, or should have been. */
export const endOf = (packets: readonly VoicePacket[]) =>
  Math.max(...packets.map(({ plays, ready }) => Math.max(plays, ready ?? 0))) + PACKET_TIME
