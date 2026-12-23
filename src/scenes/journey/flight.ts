import { MathUtils, Vector3 } from "three"

import { FLIGHT } from "@/constants/scene"

import { SHOTS } from "./shots"
import { shotAt } from "./timeline"

const { hold, ease, liftEase, lift: highest } = FLIGHT
const MAP = SHOTS.inicio.view

const target = new Vector3()

/** Same feeling of speed when zooming in and out, which a plain average does not give. */
const zoomBetween = (from: number, to: number, t: number) => from * (to / from) ** t

/**
 * Camera of the journey. On the way to another stop it backs away to show the map and then closes in on the new
 * place. Changing course halfway is smooth: a click on a distant stop stays high until it gets there.
 */
export class Flight {
  readonly target: Vector3
  private view: { width: number, height: number }
  private lift = 0
  /** Seconds since the last change of stop. */
  private elapsed = hold

  constructor(private stop: number) {
    const shot = shotAt(stop)
    this.target = new Vector3(...shot.target)
    this.view = { ...shot.view }
  }

  advance(stop: number, delta: number) {
    if (stop !== this.stop) {
      this.stop = stop
      this.elapsed = 0
    }
    this.elapsed += delta

    const shot = shotAt(stop)
    const step = 1 - Math.exp(-ease * delta)
    this.target.lerp(target.set(...shot.target), step)
    this.view.width = zoomBetween(this.view.width, shot.view.width, step)
    this.view.height = zoomBetween(this.view.height, shot.view.height, step)
    this.lift = MathUtils.damp(this.lift, this.elapsed < hold ? highest : 0, liftEase, delta)
  }

  /** Goes straight to a stop, for those who prefer no motion. */
  jump(stop: number) {
    const shot = shotAt(stop)
    this.stop = stop
    this.target.set(...shot.target)
    this.view = { ...shot.view }
    this.lift = 0
    this.elapsed = hold
  }

  /** Area that has to fit on the screen. Stops as wide as the map have nowhere to back away to. */
  get width() {
    return zoomBetween(this.view.width, Math.max(this.view.width, MAP.width), this.lift)
  }

  get height() {
    return zoomBetween(this.view.height, Math.max(this.view.height, MAP.height), this.lift)
  }
}
