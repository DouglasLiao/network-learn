import { COURIER_LEG_TIME } from "@/constants/security"

export type Leg = { from: "alice" | "router", to: "router" | "bob" | "eve", progress: number }

/** One message from Alice to Bob, which Eve may copy at the router they share. */
export class Delivery {
  /** Seconds since it left, or null while there is no message. */
  private sentFor: number | null = null
  /** Seconds since Eve started to receive her copy. */
  private copiedFor: number | null = null
  private intercepting = false

  get arrived() {
    return this.sentFor !== null && this.sentFor >= 2 * COURIER_LEG_TIME
  }

  get copied() {
    return this.copiedFor !== null && this.copiedFor >= COURIER_LEG_TIME
  }

  send() {
    this.sentFor = 0
    this.copiedFor = null
    this.intercepting = false
  }

  /** Eve keeps a copy of everything that crosses the router, even of what already passed. */
  intercept() {
    if (this.sentFor !== null) this.intercepting = true
  }

  cancel() {
    this.sentFor = null
    this.copiedFor = null
    this.intercepting = false
  }

  advance(elapsed: number) {
    if (this.sentFor === null) return
    this.sentFor += elapsed
    if (this.copiedFor !== null) this.copiedFor += elapsed
    else if (this.intercepting && this.sentFor >= COURIER_LEG_TIME) this.copiedFor = 0
  }

  /** Where the message and its copy are. */
  get legs(): Leg[] {
    if (this.sentFor === null) return []
    const crossed = this.sentFor / COURIER_LEG_TIME
    const legs: Leg[] = [
      crossed < 1
        ? { from: "alice", to: "router", progress: crossed }
        : { from: "router", to: "bob", progress: Math.min(1, crossed - 1) },
    ]
    if (this.copiedFor !== null) {
      legs.push({ from: "router", to: "eve", progress: Math.min(1, this.copiedFor / COURIER_LEG_TIME) })
    }
    return legs
  }
}
