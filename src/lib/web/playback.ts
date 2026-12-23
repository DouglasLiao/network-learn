import type { Message } from "./visit";

/** Seconds on screen: longer trips last longer, but none is instantaneous. */
const timeOnScreen = ({ duration }: Message) => Math.min(1.4, Math.max(0.7, duration / 50));

/** Position inside a list of messages, which can be watched or stepped through. */
export class Playback {
  messages: readonly Message[] = [];
  /** Message in transit. Equal to the length of the list at the end. */
  index = 0;
  /** Fraction of the way travelled by that message. */
  progress = 0;

  start(messages: readonly Message[]) {
    this.messages = messages;
    this.index = 0;
    this.progress = 0;
  }

  advance(elapsed: number) {
    const message = this.messages[this.index];
    if (!message) return;
    this.progress += elapsed / timeOnScreen(message);
    if (this.progress < 1) return;
    this.index++;
    this.progress = 0;
  }

  /** Shows a message halfway, where it is clear who talks to whom. */
  goTo(index: number) {
    this.index = Math.min(Math.max(0, index), this.messages.length);
    this.progress = 0.5;
  }
}
