import { describe, expect, it } from "vitest"

import { ACCESS_POINT, BANDS, COVERAGE_START, FAST_RATE, FLOOR, MODULATIONS, NEIGHBOR } from "@/constants/wifi"

import { centerOf, measure, noiseFloor, overlap, rateOf, receivedPower, survey, wallsBetween } from "./coverage"

const [low, middle, high] = BANDS
const start = centerOf(COVERAGE_START)
const fast = MODULATIONS[MODULATIONS.length - 1]

describe("signal", () => {
  it("fades with the distance, the frequency and the walls", () => {
    const near = { x: 3.5, z: 2.2 }
    expect(receivedPower(ACCESS_POINT, near, low)).toBeGreaterThan(receivedPower(ACCESS_POINT, start, low))
    expect(receivedPower(ACCESS_POINT, near, low)).toBeGreaterThan(receivedPower(ACCESS_POINT, near, middle))
    // One meter away in free space: 20 log f - 27.55.
    expect(receivedPower(ACCESS_POINT, { x: 2.5, z: 2.2 }, low)).toBeCloseTo(20 - 40.19, 1)
  })

  it("counts every wall in the way, and not the others", () => {
    expect(wallsBetween(ACCESS_POINT, { x: 4.5, z: 7.5 })).toBe(0)
    expect(wallsBetween(ACCESS_POINT, { x: 6.5, z: 0.5 })).toBe(1)
    expect(wallsBetween(ACCESS_POINT, { x: 14.5, z: 7.5 })).toBe(4)
    expect(wallsBetween(NEIGHBOR, { x: 14.5, z: 7.5 })).toBe(1)
  })

  it("has a noise floor that rises with the width of the channel", () => {
    expect(noiseFloor(low)).toBeCloseTo(-95, 0)
    expect(noiseFloor(middle) - noiseFloor(low)).toBeCloseTo(6, 1)
  })
})

describe("rate", () => {
  it("matches the ones of 802.11ac for a single stream", () => {
    expect(rateOf(MODULATIONS[0], low)).toBeCloseTo(6.5)
    expect(rateOf(fast, low)).toBeCloseTo(78)
    expect(rateOf(fast, middle)).toBeCloseTo(351)
    expect(rateOf(fast, high)).toBeCloseTo(702)
  })

  it("is best up close on the wide channel, and best far away on the low band", () => {
    const near = { x: 3.5, z: 3.5 }
    const far = { x: 13.5, z: 6.5 }
    expect(measure(near, "6", 1).yours).toBeGreaterThan(measure(near, "2.4", 1).yours)
    expect(measure(far, "2.4", 1).yours).toBeGreaterThan(measure(far, "5", 1).yours)
    expect(measure(far, "6", 1).modulation).toBeNull()
  })

  it("reaches the goal of the mission behind a wall, but only in few places", () => {
    const places = survey("6", 1).filter(({ walls, yours }) => walls > 0 && yours >= FAST_RATE)
    expect(places.length).toBeGreaterThan(0)
    expect(places.length).toBeLessThan((FLOOR.columns * FLOOR.rows) / 10)
    expect(survey("5", 1).every(({ yours }) => yours < FAST_RATE)).toBe(true)
    expect(measure(start, "6", 1).yours).toBeLessThan(FAST_RATE)
  })
})

describe("neighbor", () => {
  it("overlaps the channels less than four numbers away", () => {
    expect([6, 5, 3, 2, 1, 11].map((channel) => overlap(channel, 6))).toEqual([1, 0.75, 0.25, 0, 0, 0])
  })

  it("takes half of the turns, becomes noise or goes away, in the same place", () => {
    const [same, partly, away] = [6, 5, 1].map((channel) => measure(start, "2.4", channel))
    expect(same).toMatchObject({ impact: "turns", rate: away.rate, yours: away.rate / 2 })
    expect(partly.impact).toBe("noise")
    expect(partly.rate).toBeLessThan(away.rate)
    expect(away.impact).toBe("away")
  })

  it("on the same channel, either takes turns or is too weak to matter", () => {
    const impacts = new Set(survey("2.4", 6).map(({ impact }) => impact))
    expect([...impacts].sort()).toEqual(["faint", "turns"])
  })

  it("does no harm beside the router, nor in the other bands", () => {
    expect(measure({ x: 2.5, z: 2.5 }, "2.4", 5).impact).toBe("faint")
    expect(measure(start, "5", 6).impact).toBe("away")
  })
})
