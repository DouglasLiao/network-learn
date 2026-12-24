import {
  EARTH_RADIUS,
  ORBITS,
  SIGNAL_SPEED,
  TRIP_GOALS,
  TRIP_SCREEN,
  type TripMedium,
} from "@/constants/ping"

export type TripSettings = Readonly<{
  medium: TripMedium
  /** Kilometers on the ground. */
  distance: number
  /** Bits per second. */
  rate: number
  /** Bytes. */
  size: number
}>

/** Times in milliseconds. The first two are of one way. */
export type Trip = Readonly<{ length: number, transmission: number, propagation: number, roundTrip: number }>
export type TripRun = Readonly<{ settings: TripSettings, trip: Trip }>

/** Kilometers that the signal covers one way. */
export function lengthOf({ medium, distance }: Pick<TripSettings, "medium" | "distance">) {
  if (medium === "fiber") return distance
  const climb = 2 * ORBITS[medium]
  // A geostationary satellite sees both ends. The low ones pass the signal on, along an arc wider than the ground.
  return medium === "high" ? climb : climb + distance * ((EARTH_RADIUS + ORBITS.low) / EARTH_RADIUS)
}

/** What a ping takes over a single link, with nobody else on it. */
export function measure(settings: TripSettings): Trip {
  const length = lengthOf(settings)
  const speed = settings.medium === "fiber" ? SIGNAL_SPEED.glass : SIGNAL_SPEED.vacuum
  const propagation = (length / speed) * 1000
  const transmission = ((settings.size * 8) / settings.rate) * 1000
  return { length, transmission, propagation, roundTrip: 2 * (transmission + propagation) }
}

/** Where the bits are at a moment, as shares of the way that they are taking. Null once all of them arrived. */
export function bitsAt({ transmission, propagation, roundTrip }: Trip, moment: number) {
  if (moment >= roundTrip) return null
  const oneWay = roundTrip / 2
  const coming = moment >= oneWay
  const elapsed = coming ? moment - oneWay : moment
  const share = (time: number) => Math.min(1, Math.max(0, time / propagation))
  return { coming, first: share(elapsed), last: share(elapsed - transmission) }
}

/** Seconds on the screen. */
export const screenTime = ({ roundTrip }: Trip) =>
  TRIP_SCREEN.base + TRIP_SCREEN.perTenfold * Math.max(0, Math.log10(roundTrip))

/** Moment of the trip being shown, in milliseconds. */
export class TripClock {
  now = 0

  restart() {
    this.now = 0
  }

  /** Takes seconds of real time. */
  advance(elapsed: number, trip: Trip) {
    this.now = Math.min(trip.roundTrip, this.now + (elapsed / screenTime(trip)) * trip.roundTrip)
  }
}

/** What the pings so far have shown. */
export function discoveriesOf(runs: readonly TripRun[]) {
  const { timesFaster, smallGain, farAway, roundTrip: goal } = TRIP_GOALS
  const alike = (a: TripSettings, b: TripSettings) =>
    a.medium === b.medium && a.distance === b.distance && a.size === b.size
  return {
    /** Much more rate, for almost no gain. */
    uselessRate: runs.some((slow) =>
      runs.some(
        (fast) =>
          alike(slow.settings, fast.settings) &&
          fast.settings.rate >= timesFaster * slow.settings.rate &&
          fast.trip.roundTrip > (1 - smallGain) * slow.trip.roundTrip,
      ),
    ),
    slowToSend: runs.some(({ trip }) => trip.transmission > trip.propagation),
    farAndFast: runs.some(({ settings, trip }) => settings.distance >= farAway && trip.roundTrip < goal),
  }
}
