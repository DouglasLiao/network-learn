import {
  BUS_POSITIONS,
  DRAWS_SHOWN,
  END_TO_END,
  FRAME_SLOTS,
  HOSTS,
  JAM_SLOTS,
  MAX_ATTEMPTS,
  MAX_BACKOFF_EXPONENT,
  MEDIUM_STEP,
  type HostId,
} from "@/constants/link"
import { createRandom } from "@/engines/random"

export type StationStatus = "idle" | "waiting" | "sending" | "jamming" | "backing-off"

type Station = {
  status: StationStatus
  /** Frames still to be sent, the current one included. */
  queued: number
  /** Collisions of the current frame. */
  attempts: number
  /** When the current status ends, for those that end by themselves. */
  until: number
}

type Signal = { station: HostId, kind: "data" | "jam", startedAt: number, endedAt: number | null }

/** Wait drawn by a station after a collision. */
export type Draw = {
  id: number
  station: HostId
  attempt: number
  /** Slots to wait, from 0 to `most`. */
  slots: number
  most: number
}

export type MediumState = Readonly<{
  stations: Readonly<Record<HostId, Readonly<Station>>>
  collisions: number
  delivered: number
  /** Frames delivered after at least one collision. */
  recovered: number
  /** Frames given up after too many collisions. */
  abandoned: number
  /** Slots waited so far, adding up every station. */
  waited: number
  draws: readonly Draw[]
}>

const forEachHost = <T>(valueOf: (id: HostId) => T) =>
  Object.fromEntries(HOSTS.map((id) => [id, valueOf(id)])) as Record<HostId, T>

/**
 * Classic Ethernet over one cable that every station shares (CSMA/CD). Time is measured in slots: the time that a
 * signal takes to go from one end to the other and back. Each station only knows what already reached its position.
 */
export class SharedMedium {
  now = 0
  signals: Signal[] = []
  /** Replaced, never mutated, so the interface can compare references. */
  state: MediumState = {
    stations: forEachHost(() => ({ status: "idle", queued: 0, attempts: 0, until: 0 })),
    collisions: 0,
    delivered: 0,
    recovered: 0,
    abandoned: 0,
    waited: 0,
    draws: [],
  }

  private readonly random: () => number
  private pending = 0
  /** Whether the collision under way was already counted. */
  private colliding = false
  private nextId = 0

  constructor(seed = 1) {
    this.random = createRandom(seed)
  }

  send(...stations: readonly HostId[]) {
    for (const id of stations) {
      const station = this.state.stations[id]
      this.change(id, { queued: station.queued + 1, ...(station.status === "idle" && { status: "waiting" }) })
    }
  }

  /** Moves in small fixed steps, so that results do not depend on the frame rate. */
  advance(slots: number) {
    this.pending += slots
    while (this.pending >= MEDIUM_STEP) {
      this.pending -= MEDIUM_STEP
      this.now += MEDIUM_STEP
      this.step()
    }
  }

  /** Signals that can be heard at a position, from 0 to 1 along the cable. */
  heardAt(position: number): Signal[] {
    return this.signals.filter(({ station, startedAt, endedAt }) => {
      const leftAt = this.now - Math.abs(position - BUS_POSITIONS[station]) * END_TO_END
      return startedAt <= leftAt && (endedAt === null || leftAt < endedAt)
    })
  }

  private step() {
    // Everyone listens before anyone acts, so the order of the stations does not matter.
    const hears = forEachHost((id) => this.heardAt(BUS_POSITIONS[id]).some(({ station }) => station !== id))
    for (const id of HOSTS) this.act(id, hears[id])

    const active = HOSTS.some((id) => ["sending", "jamming"].includes(this.state.stations[id].status))
    if (!active) this.colliding = false
    this.signals = this.signals.filter(({ endedAt }) => endedAt === null || this.now < endedAt + END_TO_END)
  }

  private act(id: HostId, hearsOthers: boolean) {
    const { status, until } = this.state.stations[id]
    if (status === "waiting" && !hearsOthers) {
      this.emit(id, "data")
      this.change(id, { status: "sending", until: this.now + FRAME_SLOTS })
    } else if (status === "sending" && hearsOthers) {
      this.collide(id)
    } else if (status === "sending" && this.now >= until) {
      this.finish(id)
    } else if (status === "jamming" && this.now >= until) {
      this.backOff(id)
    } else if (status === "backing-off" && this.now >= until) {
      this.change(id, { status: "waiting" })
    }
  }

  private collide(id: HostId) {
    this.silence(id)
    this.emit(id, "jam")
    this.change(id, {
      status: "jamming",
      attempts: this.state.stations[id].attempts + 1,
      until: this.now + JAM_SLOTS,
    })
    if (this.colliding) return
    this.colliding = true
    this.state = { ...this.state, collisions: this.state.collisions + 1 }
  }

  private backOff(id: HostId) {
    this.silence(id)
    const { attempts } = this.state.stations[id]
    if (attempts === MAX_ATTEMPTS) {
      this.state = { ...this.state, abandoned: this.state.abandoned + 1 }
      this.nextFrame(id)
      return
    }
    const choices = 2 ** Math.min(attempts, MAX_BACKOFF_EXPONENT)
    const slots = Math.floor(this.random() * choices)
    const draw = { id: this.nextId++, station: id, attempt: attempts, slots, most: choices - 1 }
    this.state = {
      ...this.state,
      waited: this.state.waited + slots,
      draws: [...this.state.draws, draw].slice(-DRAWS_SHOWN),
    }
    this.change(id, { status: "backing-off", until: this.now + slots })
  }

  private finish(id: HostId) {
    const { delivered, recovered, stations } = this.state
    this.silence(id)
    this.state = {
      ...this.state,
      delivered: delivered + 1,
      recovered: recovered + (stations[id].attempts > 0 ? 1 : 0),
    }
    this.nextFrame(id)
  }

  private nextFrame(id: HostId) {
    const queued = this.state.stations[id].queued - 1
    this.change(id, { queued, attempts: 0, status: queued > 0 ? "waiting" : "idle" })
  }

  private emit(station: HostId, kind: Signal["kind"]) {
    this.signals.push({ station, kind, startedAt: this.now, endedAt: null })
  }

  private silence(id: HostId) {
    for (const signal of this.signals) if (signal.station === id) signal.endedAt ??= this.now
  }

  private change(id: HostId, change: Partial<Station>) {
    const { stations } = this.state
    this.state = { ...this.state, stations: { ...stations, [id]: { ...stations[id], ...change } } }
  }
}
