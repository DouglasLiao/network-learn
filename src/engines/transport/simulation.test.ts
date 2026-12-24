import { describe, expect, it } from "vitest"

import { TcpSimulation } from "./simulation"

const kinds = (sim: TcpSimulation) => sim.events.map(({ kind }) => kind)

function advanceUntil(sim: TcpSimulation, done: () => boolean, limit = 100) {
  while (!done()) {
    if (sim.now > limit) throw new Error("condition never met")
    sim.advance(0.01)
  }
}

describe("growth", () => {
  it("doubles the window every round trip in slow start", () => {
    const sim = new TcpSimulation({ receiverWindow: 64 })
    expect(sim.cwnd).toBe(1)
    sim.advance(1)
    expect(sim.cwnd).toBe(2)
    advanceUntil(sim, () => sim.base === 3)
    expect(sim.cwnd).toBe(4)
  })

  it("grows about one segment per round trip after reaching ssthresh", () => {
    const sim = new TcpSimulation({ receiverWindow: 64 })
    advanceUntil(sim, () => sim.phase === "congestion-avoidance")
    expect(sim.cwnd).toBe(8)
    const windowEnd = sim.nextSeq
    advanceUntil(sim, () => sim.base >= windowEnd)
    expect(sim.cwnd).toBeGreaterThan(8.7)
    expect(sim.cwnd).toBeLessThan(9.3)
  })

  it("never has more in flight than the receiver allows", () => {
    const sim = new TcpSimulation({ receiverWindow: 5 })
    for (let i = 0; i < 2000; i++) {
      sim.advance(0.01)
      expect(sim.inFlight).toBeLessThanOrEqual(5)
    }
    expect(sim.cwnd).toBeGreaterThan(5)
  })
})

describe("loss", () => {
  it("recovers one lost segment with fast retransmit and halves the window", () => {
    const sim = new TcpSimulation()
    advanceUntil(sim, () => sim.cwnd >= 10)
    sim.loseNextSegment()
    advanceUntil(sim, () => sim.phase === "fast-recovery")
    expect(sim.duplicateAcks).toBe(3)
    const { ssthresh } = sim
    expect(ssthresh).toBe(sim.inFlight / 2)
    expect(sim.packets.some(({ kind, seq, retransmission }) => kind === "data" && seq === sim.base && retransmission)).toBe(true)
    advanceUntil(sim, () => sim.phase === "congestion-avoidance")
    expect(sim.cwnd).toBe(ssthresh)
    sim.advance(5)
    expect(kinds(sim)).not.toContain("timeout")
  })

  it("times out when no ACK comes back, then restarts from one segment", () => {
    const sim = new TcpSimulation()
    advanceUntil(sim, () => sim.cwnd >= 10)
    const { inFlight, base } = sim
    sim.takeNetworkDown()
    sim.bringNetworkBack()
    advanceUntil(sim, () => kinds(sim).includes("timeout"))
    expect(sim.cwnd).toBe(1)
    expect(sim.ssthresh).toBe(inFlight / 2)
    expect(sim.phase).toBe("slow-start")
    sim.advance(10)
    expect(sim.base).toBeGreaterThan(base + inFlight)
    expect(kinds(sim).filter((kind) => kind === "timeout")).toHaveLength(1)
  })

  it("delivers nothing while the network is down, waiting twice as long after each timeout", () => {
    const sim = new TcpSimulation()
    advanceUntil(sim, () => sim.cwnd >= 6)
    sim.takeNetworkDown()
    const { expected } = sim
    sim.advance(25)
    expect(sim.expected).toBe(expected)
    const times = sim.events.filter(({ kind }) => kind === "timeout").map(({ time }) => time)
    expect(times.length).toBeGreaterThanOrEqual(3)
    expect((times[2] - times[1]) / (times[1] - times[0])).toBeCloseTo(2)

    sim.bringNetworkBack()
    sim.advance(25)
    expect(sim.expected).toBeGreaterThan(expected)
    expect(sim.outage).toBe(false)
  })

  it("lowers the threshold only on the first of several timeouts of the same segment", () => {
    const sim = new TcpSimulation()
    advanceUntil(sim, () => sim.cwnd >= 10)
    const { inFlight } = sim
    sim.takeNetworkDown()
    sim.advance(25)
    expect(kinds(sim).filter((kind) => kind === "timeout").length).toBeGreaterThanOrEqual(3)
    expect(sim.ssthresh).toBe(inFlight / 2)

    // Once that segment gets through, a new outage counts again.
    sim.bringNetworkBack()
    advanceUntil(sim, () => sim.phase === "congestion-avoidance")
    advanceUntil(sim, () => sim.cwnd >= 8)
    const later = sim.inFlight
    sim.takeNetworkDown()
    sim.advance(25)
    expect(sim.ssthresh).toBe(later / 2)
  })

  it("times out when the window is too small for three duplicate ACKs", () => {
    const sim = new TcpSimulation({ receiverWindow: 3 })
    sim.advance(5)
    sim.loseNextSegment()
    sim.advance(6)
    expect(kinds(sim)).toContain("timeout")
    expect(kinds(sim)).not.toContain("fast-retransmit")
  })

  it("keeps delivering in order under heavy random loss", () => {
    for (let seed = 1; seed <= 20; seed++) {
      const sim = new TcpSimulation({ lossRate: 0.2, seed })
      sim.advance(150)
      const delivered = sim.expected
      sim.advance(150)
      expect(sim.expected).toBeGreaterThan(delivered)
      expect(sim.base).toBeLessThanOrEqual(sim.expected)
      expect([...sim.buffered].every((seq) => seq > sim.expected)).toBe(true)
    }
  })
})

it("gives the same result whatever the step size", () => {
  const run = (step: number) => {
    const sim = new TcpSimulation({ lossRate: 0.05, seed: 7 })
    for (let i = 0; i < Math.round(40 / step); i++) sim.advance(step)
    return [sim.base, sim.nextSeq, sim.expected, sim.cwnd, sim.events.length]
  }
  expect(run(0.01)).toEqual(run(0.5))
})
