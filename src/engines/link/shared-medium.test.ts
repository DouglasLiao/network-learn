import { describe, expect, it } from "vitest"

import { BUS_POSITIONS, END_TO_END, FRAME_SLOTS, HOSTS } from "@/constants/link"

import { SharedMedium } from "./shared-medium"

const isQuiet = ({ state }: SharedMedium) => HOSTS.every((id) => state.stations[id].status === "idle")

function runUntilQuiet(medium: SharedMedium) {
  for (let i = 0; i < 40_000 && !isQuiet(medium); i++) medium.advance(0.05)
  expect(isQuiet(medium)).toBe(true)
}

describe("shared medium", () => {
  it("delivers a lonely frame without collisions", () => {
    const medium = new SharedMedium()
    medium.send("B")
    runUntilQuiet(medium)
    expect(medium.state).toMatchObject({ delivered: 1, collisions: 0, waited: 0, draws: [] })
  })

  it("makes a station wait for the cable to be quiet", () => {
    const medium = new SharedMedium()
    medium.send("A")
    medium.advance(FRAME_SLOTS / 2)
    medium.send("D")
    medium.advance(0.1)
    expect(medium.state.stations.D.status).toBe("waiting")
    runUntilQuiet(medium)
    expect(medium.state).toMatchObject({ delivered: 2, collisions: 0 })
  })

  it("takes time to reach the other end, which is how a collision may happen", () => {
    const medium = new SharedMedium()
    medium.send("A")
    medium.advance(END_TO_END * 0.8)
    expect(medium.heardAt(BUS_POSITIONS.B)).toHaveLength(1)
    expect(medium.heardAt(BUS_POSITIONS.D)).toHaveLength(0)
    medium.send("D")
    medium.advance(1)
    expect(medium.state.collisions).toBe(1)
  })

  it("resolves collisions between any stations, doubling the range of the draw", () => {
    let longest = 0
    for (let seed = 1; seed <= 60; seed++) {
      const medium = new SharedMedium(seed)
      medium.send(...HOSTS)
      runUntilQuiet(medium)
      const { delivered, abandoned, collisions, draws } = medium.state
      expect([delivered, abandoned]).toEqual([HOSTS.length, 0])
      expect(collisions).toBeGreaterThan(0)
      for (const { attempt, slots, most } of draws) {
        expect(most).toBe(2 ** attempt - 1)
        expect(slots).toBeLessThanOrEqual(most)
        longest = Math.max(longest, attempt)
      }
    }
    expect(longest).toBeGreaterThan(1)
  })

  it("never finishes a frame that another station disturbed", () => {
    const medium = new SharedMedium(5)
    medium.send("A", "D", "A", "D", "B")
    for (let i = 0; i < 20_000 && !isQuiet(medium); i++) {
      const before = medium.state
      medium.advance(1 / 64)
      if (medium.state.delivered === before.delivered) continue
      const sender = HOSTS.find((id) => before.stations[id].status === "sending" && medium.state.stations[id].status !== "sending")!
      const others = medium.signals.filter(({ station }) => station !== sender)
      const start = medium.now - FRAME_SLOTS
      expect(others.every(({ startedAt, endedAt }) => startedAt >= medium.now - 1 / 64 || (endedAt ?? 0) <= start)).toBe(true)
    }
    expect(medium.state.delivered).toBe(5)
  })
})
