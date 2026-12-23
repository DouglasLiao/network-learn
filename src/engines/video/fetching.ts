import {
  DISTANCES,
  FETCH_RATE,
  FETCH_SPEED,
  FETCH_TIME,
  FIRST_WINDOW,
  LINK_RATE,
  OPENING_TRIPS,
  SEGMENT_MEGABITS,
  type DistanceId,
  type FetchMode,
  type PartSize,
  type PhaseKind,
} from "@/constants/video"

export type FetchSettings = Readonly<{
  mode: FetchMode
  distance: DistanceId
  /** Seconds of video in each part. */
  part: PartSize
}>

export type Phase = Readonly<{
  kind: PhaseKind
  start: number
  end: number
  /** Megabits per second. Zero while nothing but requests is on the way. */
  rate: number
}>

export type Fetching = Readonly<{
  phases: readonly Phase[]
  /** Seconds until the last byte. */
  total: number
  /** Share of the link that was used, in percent. */
  used: number
  /** Seconds in which nothing arrived. */
  idle: number
}>

export const roundTripOf = (id: DistanceId) => DISTANCES.find((distance) => distance.id === id)?.roundTrip ?? 0

/** Downloads a stretch of video, round by round. The window doubles in each one until it fills the link. */
export function fetchVideo({ mode, distance, part }: FetchSettings): Fetching {
  const roundTrip = roundTripOf(distance)
  const segmentTime = SEGMENT_MEGABITS / LINK_RATE
  const fullWindow = roundTrip / segmentTime
  const phases: Phase[] = []
  let now = 0
  let window = FIRST_WINDOW

  const push = (kind: PhaseKind, duration: number, rate = 0) => {
    phases.push({ kind, start: now, end: now + duration, rate })
    now += duration
  }

  // Asked together, the parts come one after the other with no gap, as if they were one.
  const files = mode === "together" ? 1 : FETCH_TIME / part
  const segments = Math.ceil((FETCH_RATE * FETCH_TIME) / files / SEGMENT_MEGABITS)

  for (let file = 0; file < files; file++) {
    if (file === 0 || mode === "fresh") {
      push("open", OPENING_TRIPS * roundTrip)
      window = FIRST_WINDOW
    }
    push("ask", roundTrip)
    let left = segments
    while (left > 0) {
      if (window >= fullWindow || left <= window) {
        push("send", left * segmentTime, LINK_RATE)
        left = 0
      } else {
        // The sender has to wait for the confirmations before going on.
        push("send", roundTrip, (window * SEGMENT_MEGABITS) / roundTrip)
        left -= window
        window *= 2
      }
    }
  }

  const ideal = (FETCH_RATE * FETCH_TIME) / LINK_RATE
  const idle = phases.reduce((sum, { rate, start, end }) => (rate === 0 ? sum + end - start : sum), 0)
  return { phases, total: now, used: (ideal / now) * 100, idle }
}

export const phaseAt = ({ phases }: Fetching, time: number) => phases.find(({ end }) => time < end)

/** Moment of the download being shown. */
export class FetchClock {
  now = 0

  restart() {
    this.now = 0
  }

  /** Takes seconds of real time. */
  advance(elapsed: number) {
    this.now += elapsed * FETCH_SPEED
  }
}
