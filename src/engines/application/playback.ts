import { PLAYBACK_RATE, TIME_ON_SCREEN } from "@/constants/application"

import type { Message } from "./visit"

export type Timed = { duration: number }

/** Position inside a list of messages, which can be watched or stepped through. */
export class Playback<T extends Timed = Message> {
  messages: readonly T[] = []
  /** Message in transit. Equal to the length of the list at the end. */
  index = 0
  /** Fraction of the way travelled by that message. */
  progress = 0

  constructor(private timeOnScreen = TIME_ON_SCREEN) {}

  start(messages: readonly T[]) {
    this.messages = messages
    this.index = 0
    this.progress = 0
  }

  advance(elapsed: number) {
    const message = this.messages[this.index]
    if (!message) return
    const { min, max } = this.timeOnScreen
    this.progress += elapsed / Math.min(max, Math.max(min, message.duration / PLAYBACK_RATE))
    if (this.progress < 1) return
    this.index++
    this.progress = 0
  }

  /** Shows a message halfway, where it is clear who talks to whom. */
  goTo(index: number) {
    this.index = Math.min(Math.max(0, index), this.messages.length)
    this.progress = 0.5
  }
}
