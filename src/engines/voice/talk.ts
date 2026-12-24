import {
  BASE_DELAY,
  CALM,
  FIRST_GUESS,
  HIDDEN_LIMIT,
  PACKET_TIME,
  PHRASE_TIME,
  STORM,
  TALK_LOSS,
  TALK_SEED,
  TALK_SHAPE,
  WEATHERS,
  type LossKind,
  type TalkFate,
  type WaitMode,
  type WeatherId,
} from "@/constants/voice"
import { createRandom } from "@/engines/random"

export type TalkSettings = Readonly<{
  waitMode: WaitMode
  /** With a fixed wait, the time added to the fastest trip. */
  wait: number
  /** With an adaptive one, the weight of the newest packet in the averages, and how many deviations of margin. */
  memory: number
  margin: number
  weather: WeatherId
  loss: LossKind
  /** Whether a missing piece is covered with a repetition of the one before it. */
  conceal: boolean
}>

/** Moments are milliseconds since the start of the call. */
export type TalkPacket = Readonly<{
  phrase: number
  sent: number
  /** Null if it was lost. */
  arrives: number | null
  plays: number
  fate: TalkFate
}>

export type Talk = Readonly<{
  packets: readonly TalkPacket[]
  /** From the moment in which each sentence is spoken to the moment in which it is played. */
  waits: readonly number[]
  /** Percent of the speech with each fate. */
  share: Readonly<Record<TalkFate, number>>
  /** Average from mouth to ear, in milliseconds. */
  delay: number
}>

const COUNT = TALK_SHAPE.phrases * TALK_SHAPE.packets
const INDEXES = Array.from({ length: COUNT }, (_, i) => i)

/** The same draws serve every setting, so that changing one of them changes nothing else. */
const DRAWS = (() => {
  const random = createRandom(TALK_SEED)
  return INDEXES.map(() => ({ delay: random() ** 2, luck: random(), burst: random() }))
})()

const isLost = (loss: LossKind, index: number) => {
  if (loss === "none") return false
  if (loss === "spread") return DRAWS[index].luck < TALK_LOSS.spread
  return DRAWS.slice(Math.max(0, index - TALK_LOSS.burstLength + 1), index + 1).some(({ burst }) => burst < TALK_LOSS.burst)
}

/** Moving averages of the trip and of how far each trip was from it. The recent ones count more. */
export function createEstimate(memory: number) {
  let { delay, deviation } = FIRST_GUESS
  return {
    add: (trip: number) => {
      delay = (1 - memory) * delay + memory * trip
      deviation = (1 - memory) * deviation + memory * Math.abs(trip - delay)
    },
    /** When to play a piece, counted from the moment in which it was spoken. */
    waitFor: (margin: number) => delay + margin * deviation,
  }
}

export function simulateTalk(settings: TalkSettings): Talk {
  const { waitMode, wait, memory, margin, weather, loss, conceal } = settings
  const { from, to } = WEATHERS.find(({ id }) => id === weather) ?? WEATHERS[0]
  const trips = INDEXES.map((index) => {
    const phrase = Math.floor(index / TALK_SHAPE.packets)
    const sent = phrase * PHRASE_TIME + (index % TALK_SHAPE.packets) * PACKET_TIME
    const { base, jitter } = phrase >= from && phrase < to ? STORM : CALM
    return { index, phrase, sent, arrives: isLost(loss, index) ? null : sent + base + DRAWS[index].delay * jitter }
  })

  /** The averages follow every packet, but the wait only changes with the first one that arrives of each sentence. */
  const waits: number[] = []
  const estimate = createEstimate(memory)
  const received = trips
    .flatMap(({ phrase, sent, arrives }) => (arrives === null ? [] : { phrase, sent, arrives }))
    .sort((a, b) => a.arrives - b.arrives)
  for (const { phrase, sent, arrives } of received) {
    estimate.add(arrives - sent)
    waits[phrase] ??= waitMode === "fixed" ? BASE_DELAY + wait : estimate.waitFor(margin)
  }

  let missing = 0
  const packets = trips.map(({ index, phrase, sent, arrives }): TalkPacket => {
    // Silence before a sentence is nothing that could be repeated.
    if (index % TALK_SHAPE.packets === 0) missing = conceal ? HIDDEN_LIMIT : 0
    const plays = sent + waits[phrase]
    const onTime = arrives !== null && arrives <= plays
    missing = onTime ? 0 : missing + 1
    const fate = onTime ? "heard" : conceal && missing <= HIDDEN_LIMIT ? "hidden" : arrives === null ? "lost" : "late"
    return { phrase, sent, arrives, plays, fate }
  })

  const percent = (wanted: TalkFate) => (packets.filter(({ fate }) => fate === wanted).length / COUNT) * 100
  return {
    packets,
    waits,
    share: { heard: percent("heard"), hidden: percent("hidden"), late: percent("late"), lost: percent("lost") },
    delay: PACKET_TIME + waits.reduce((sum, value) => sum + value, 0) / waits.length,
  }
}

export const endOfTalk = ({ packets }: Talk) =>
  Math.max(...packets.map(({ plays, arrives }) => Math.max(plays, arrives ?? 0))) + PACKET_TIME * 5
