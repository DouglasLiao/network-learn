/** Moment of a run being shown, in simulated milliseconds. */
export class VoiceClock {
  now = 0

  /** Takes the simulated milliseconds shown in one second. */
  constructor(readonly rate: number) {}

  goTo(moment: number) {
    this.now = moment
  }

  /** Takes seconds of real time. */
  advance(elapsed: number) {
    this.now += elapsed * this.rate
  }
}
