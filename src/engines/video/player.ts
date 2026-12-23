import {
  BUFFER_LIMIT,
  BUFFER_TO_PLAY,
  CAUTION,
  LEVELS,
  LOW_BUFFER,
  MEASURE_TIME,
  NETWORK_START,
  PART_COUNT,
  PART_TIME,
  PLAYER_STEP,
  REQUEST_TIME,
  SAMPLE_TIME,
  SKIP_TIME,
  VIDEO_TIME,
  type PartState,
} from "@/constants/video"

/** The player chooses, or always the same level. */
export type Quality = "auto" | number
export type PlayerPhase = "starting" | "playing" | "stalled" | "ended"
export type PlayerPart = Readonly<{ level: number, state: PartState }>
export type BufferSample = Readonly<{ time: number, stored: number, stalled: boolean }>

type Request = { level: number, wait: number, left: number, total: number, elapsed: number }

const EMPTY: PlayerPart = { level: 0, state: "ahead" }

/** Best level within what the network seems to give. With little video stored, it does not take chances. */
export function chooseLevel(measured: number | null, stored: number) {
  if (measured === null) return 0
  const budget = measured * (stored < LOW_BUFFER ? CAUTION.low : CAUTION.usual)
  return Math.max(0, LEVELS.findLastIndex(({ rate }) => rate <= budget))
}

/** Plays a video whose parts are requested one by one, each in the quality that seems best at that moment. */
export class Player {
  /** Megabits per second. */
  network: number = NETWORK_START
  phase: PlayerPhase = "starting"
  /** Seconds since the start, and the second of the video on the screen. */
  time = 0
  position = 0
  /** Rate seen by the player, which only knows what arrives. */
  measured: number | null = null
  stalls = 0
  stalledTime = 0
  /** Seconds of video that arrived and were never watched. */
  discarded = 0
  /** Requests given up on because they would arrive too late. */
  abandoned = 0
  /** Whether every part so far was left to the player to choose. */
  onlyAuto = true
  request: Request | null = null
  parts: PlayerPart[] = Array.from({ length: PART_COUNT }, () => EMPTY)
  history: BufferSample[] = [{ time: 0, stored: 0, stalled: false }]
  quality: Quality = "auto"
  /** First part not stored yet. */
  private next = 0

  /** Seconds of video ready to be watched. */
  get stored() {
    return Math.max(0, this.next * PART_TIME - this.position)
  }

  /** How much of the part on its way has arrived, from 0 to 1. */
  get progress() {
    return this.request ? 1 - this.request.left / this.request.total : 0
  }

  get canSkip() {
    return this.phase !== "ended" && this.position + SKIP_TIME < VIDEO_TIME
  }

  /** Takes effect at once for the network, and from the next request on for the quality. */
  configure(change: Partial<Pick<Player, "network" | "quality">>) {
    Object.assign(this, change)
  }

  advance(seconds: number) {
    for (let left = seconds; left > 1e-9 && this.phase !== "ended"; left -= PLAYER_STEP) this.step(Math.min(left, PLAYER_STEP))
  }

  /** Jumps ahead. What was stored for the seconds in between, or on its way, is of no use anymore. */
  skip() {
    if (!this.canSkip) return
    const target = this.position + SKIP_TIME
    const current = Math.floor(this.position / PART_TIME)
    const first = Math.floor(target / PART_TIME)
    this.discarded += Math.min(this.stored, SKIP_TIME)
    this.parts = this.parts.map((part, i) => {
      if (i >= first || part.state === "watched") return part
      if (part.state === "loading") return EMPTY
      return part.state === "stored" ? { ...part, state: i === current ? "watched" : "discarded" } : part
    })
    this.request = null
    if (this.next <= first) {
      this.next = first
      this.phase = "starting"
    }
    this.position = this.phase === "starting" ? first * PART_TIME : target
    this.sample()
  }

  /** Whether the picture got worse and then better again. */
  get recovered() {
    let best = 0
    let fell = false
    let lowest = 0
    for (const { level, state } of this.parts) {
      if (state === "ahead" || state === "loading") continue
      if (level < best && (!fell || level < lowest)) {
        fell = true
        lowest = level
      } else if (fell && level > lowest) return true
      best = Math.max(best, level)
    }
    return false
  }

  /** Mean rate of what was watched, in megabits per second. */
  get watchedRate() {
    const watched = this.parts.filter(({ state }) => state === "watched")
    return watched.length > 0 ? watched.reduce((sum, { level }) => sum + LEVELS[level].rate, 0) / watched.length : 0
  }

  private step(dt: number) {
    this.time += dt
    this.download(dt)
    this.play(dt)
    if (this.time - (this.history.at(-1)?.time ?? 0) >= SAMPLE_TIME) this.sample()
  }

  private sample() {
    this.history.push({ time: this.time, stored: this.stored, stalled: this.phase === "stalled" })
  }

  private play(dt: number) {
    const complete = this.next === PART_COUNT
    if (this.phase === "starting" || this.phase === "stalled") {
      if (this.phase === "stalled") this.stalledTime += dt
      if (this.stored >= BUFFER_TO_PLAY || complete) this.phase = "playing"
      return
    }
    this.position = Math.min(this.position + dt, this.next * PART_TIME)
    const seen = Math.floor(this.position / PART_TIME + 1e-9)
    this.parts = this.parts.some(({ state }, i) => state === "stored" && i < seen)
      ? this.parts.map((part, i) => (part.state === "stored" && i < seen ? { ...part, state: "watched" } : part))
      : this.parts
    if (this.stored > 1e-9) return
    if (complete) {
      this.phase = "ended"
      this.sample()
    } else {
      this.phase = "stalled"
      this.stalls++
      this.sample()
    }
  }

  private ask(level: number) {
    const total = LEVELS[level].rate * PART_TIME
    this.request = { level, wait: REQUEST_TIME, left: total, total, elapsed: 0 }
    this.setPart(this.next, { level, state: "loading" })
  }

  private setPart(index: number, part: PlayerPart) {
    this.parts = this.parts.map((old, i) => (i === index ? part : old))
  }

  private download(dt: number) {
    const { request } = this
    if (!request) {
      if (this.next === PART_COUNT || this.stored > BUFFER_LIMIT - PART_TIME) return
      if (this.quality !== "auto") this.onlyAuto = false
      this.ask(this.quality === "auto" ? chooseLevel(this.measured, this.stored) : this.quality)
      return
    }
    if (request.wait > 0) {
      request.wait -= dt
      return
    }
    request.elapsed += dt
    request.left = Math.max(0, request.left - this.network * dt)
    this.measured =
      this.measured === null
        ? this.network
        : this.measured + (this.network - this.measured) * (1 - Math.exp(-dt / MEASURE_TIME))
    if (request.left === 0) {
      this.setPart(this.next, { level: request.level, state: "stored" })
      this.next++
      this.request = null
    } else if (this.quality === "auto" && request.elapsed > MEASURE_TIME) this.reconsider(request, this.measured)
  }

  /** A part that would only arrive after its time gives way to a lighter one. */
  private reconsider({ level, left }: Request, measured: number) {
    if (left / measured <= this.stored) return
    const lighter = chooseLevel(measured, 0)
    if (lighter >= level || LEVELS[lighter].rate * PART_TIME >= left) return
    this.abandoned++
    this.ask(lighter)
  }
}
