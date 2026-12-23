import { RELIABLE_STREAK, TIME_ON_CABLE } from "@/constants/signal"

import { transmit, type LineConfig, type Transmission } from "./channel"

export type LineState = Readonly<{
  config: LineConfig
  transmission: Transmission
  /** Totals since the configuration last changed. */
  bitsSent: number
  bitErrors: number
  /** Transmissions without errors in a row. */
  cleanStreak: number
  /** Whether Manchester got through where NRZ, under the same conditions, made mistakes. */
  manchesterWon: boolean
}>

/** Sends the same bits over and over, each time with new noise. */
export class RepeatingLine {
  /** Fraction of the current transmission already sent. */
  progress = 0
  /** Replaced, never mutated, so the interface can compare references. */
  state: LineState

  private readonly bits: string
  private seed = 1
  /** Conditions in which NRZ made mistakes. */
  private readonly hardForNrz = new Set<string>()

  constructor(bits: string, config: LineConfig) {
    this.bits = bits
    this.state = this.startWith(config)
  }

  configure(change: Partial<LineConfig>) {
    this.state = this.startWith({ ...this.state.config, ...change })
  }

  advance(elapsed: number) {
    this.progress += elapsed / TIME_ON_CABLE
    if (this.progress < 1) return
    this.progress %= 1
    this.finish()
  }

  /** Counts the current transmission and prepares another one. */
  finish() {
    const { config, transmission, bitsSent, bitErrors, manchesterWon } = this.state
    const errors = transmission.errors.length
    const cleanStreak = errors === 0 ? this.state.cleanStreak + 1 : 0
    const conditions = [config.distance, config.noise, config.repeater].join()
    if (config.code === "nrz" && errors > 0) this.hardForNrz.add(conditions)
    const wins = config.code === "manchester" && cleanStreak >= RELIABLE_STREAK && this.hardForNrz.has(conditions)
    this.seed++
    this.state = {
      config,
      transmission: transmit(this.bits, config, this.seed),
      bitsSent: bitsSent + this.bits.length,
      bitErrors: bitErrors + errors,
      cleanStreak,
      manchesterWon: manchesterWon || wins,
    }
  }

  private startWith(config: LineConfig): LineState {
    return {
      config,
      transmission: transmit(this.bits, config, this.seed),
      bitsSent: 0,
      bitErrors: 0,
      cleanStreak: 0,
      manchesterWon: false,
    }
  }
}
