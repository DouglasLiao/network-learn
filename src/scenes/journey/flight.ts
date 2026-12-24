import { MathUtils, Vector3 } from "three"

import { FLIGHT, JOURNEY_TRIP, MAP_SPACING } from "@/constants/scene"
import { journeyOf } from "@/content/journeys"
import type { StopId } from "@/content/lessons"

import { overviewOf, placeOf, shotAt } from "./world"

const { hold, ease, liftEase, lift: highest } = FLIGHT
const { minTime, timePerMap, swing, swingEase, backAway } = JOURNEY_TRIP

const target = new Vector3()

/** Same feeling of speed when zooming in and out, which a plain average does not give. */
const zoomBetween = (from: number, to: number, t: number) => from * (to / from) ** t

const placeOfStop = (stop: StopId) => placeOf(journeyOf(stop).id)

/**
 * Camera of the journeys. On the way to another stop it backs away to show the map and then closes in on the new
 * place. On the way to another journey it also travels sideways to the next map, turning around it as it goes.
 * Changing course halfway is smooth: a click on a distant stop stays high until it gets there.
 */
export class Flight {
  /** Point to look at, in the coordinates of the current map. */
  readonly target: Vector3
  /** Distance to the right of the first map. */
  place: number
  /** Turn around the target, in radians. */
  swing = 0
  private view: { width: number, height: number }
  private lift = 0
  /** Seconds since the last change of stop, and how long to stay high after it. */
  private elapsed = hold
  private highTime = hold
  private trip = { from: 0, to: 0, seconds: 0, duration: 0 }

  constructor(private stop: StopId) {
    const shot = shotAt(stop)
    this.target = new Vector3(...shot.target)
    this.view = { ...shot.view }
    this.place = placeOfStop(stop)
    this.trip.from = this.trip.to = this.place
  }

  /** Goes to a stop at once, as in a cut. */
  settle(stop: StopId) {
    const shot = shotAt(stop)
    this.stop = stop
    this.target.set(...shot.target)
    this.view = { ...shot.view }
    this.place = placeOfStop(stop)
    this.trip = { from: this.place, to: this.place, seconds: 0, duration: 0 }
    this.swing = this.lift = 0
    this.elapsed = this.highTime = hold
  }

  /** Share of the way to the next map, from 0 to 1. */
  get progress() {
    const { seconds, duration } = this.trip
    return duration === 0 ? 1 : Math.min(1, seconds / duration)
  }

  advance(stop: StopId, delta: number) {
    if (stop !== this.stop) {
      this.stop = stop
      this.elapsed = 0
      const to = placeOfStop(stop)
      if (to !== this.trip.to) {
        const maps = Math.abs(to - this.place) / MAP_SPACING
        this.trip = { from: this.place, to, seconds: 0, duration: minTime + timePerMap * maps }
        this.highTime = this.trip.duration / 2
      } else {
        this.highTime = Math.max(hold, this.progress < 1 ? this.trip.duration / 2 - this.trip.seconds : 0)
      }
    }
    this.elapsed += delta
    this.trip.seconds += delta

    const { from, to } = this.trip
    this.place = MathUtils.lerp(from, to, MathUtils.smootherstep(this.progress, 0, 1))
    const turn = Math.sin(this.progress * Math.PI) * swing * Math.sign(to - from)
    this.swing = MathUtils.damp(this.swing, turn, swingEase, delta)

    const shot = shotAt(stop)
    const step = 1 - Math.exp(-ease * delta)
    this.target.lerp(target.set(...shot.target), step)
    this.view.width = zoomBetween(this.view.width, shot.view.width, step)
    this.view.height = zoomBetween(this.view.height, shot.view.height, step)
    this.lift = MathUtils.damp(this.lift, this.elapsed < this.highTime ? highest : 0, liftEase, delta)
  }

  /** Area that has to fit on the screen. Stops as wide as the map have nowhere to back away to. */
  get width() {
    return this.lifted("width")
  }

  get height() {
    return this.lifted("height")
  }

  private lifted(side: "width" | "height") {
    const near = this.view[side]
    const far = zoomBetween(near, Math.max(near, overviewOf(this.stop).view[side]), this.lift)
    return far * (1 + backAway * Math.abs(this.swing / swing))
  }
}
