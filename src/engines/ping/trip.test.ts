import { describe, expect, it } from "vitest"

import { TRIP_START } from "@/constants/ping"

import { bitsAt, discoveriesOf, measure, TripClock, type TripSettings } from "./trip"

const trip = (change: Partial<TripSettings> = {}) => measure({ ...TRIP_START, ...change })
const run = (change: Partial<TripSettings> = {}) => ({ settings: { ...TRIP_START, ...change }, trip: trip(change) })

describe("time of a ping", () => {
  it("adds 10 ms per 1000 km of fiber, there and back", () => {
    expect(trip().propagation).toBe(5)
    expect(2 * trip({ distance: 10_000 }).propagation).toBe(100)
  })

  it("counts every bit of the packet against the rate", () => {
    expect(trip({ size: 1500, rate: 1_000_000 }).transmission).toBe(12)
    expect(trip({ size: 84, rate: 56_000 }).transmission).toBeCloseTo(12)
  })

  it("takes almost half a second by a geostationary satellite, however near the other side is", () => {
    const [near, far] = [0.01, 10_000].map((distance) => trip({ medium: "high", distance }).roundTrip)
    expect(near).toBe(far)
    expect(near).toBeGreaterThan(477)
    expect(near).toBeLessThan(478)
  })

  it("makes low satellites faster than fiber only when it is far", () => {
    expect(trip({ medium: "low" }).roundTrip).toBeGreaterThan(trip().roundTrip)
    expect(trip({ medium: "low", distance: 10_000 }).roundTrip).toBeLessThan(trip({ distance: 10_000 }).roundTrip)
  })
})

describe("bits on the way", () => {
  const slow = trip({ distance: 1000, rate: 1_000_000, size: 1500 })

  it("fill the way when they take longer to leave than to travel", () => {
    expect(bitsAt(slow, 0)).toEqual({ coming: false, first: 0, last: 0 })
    expect(bitsAt(slow, 5)).toEqual({ coming: false, first: 1, last: 0 })
    expect(bitsAt(slow, 14.5)).toEqual({ coming: false, first: 1, last: 0.5 })
    expect(bitsAt(slow, 17)).toEqual({ coming: true, first: 0, last: 0 })
    expect(bitsAt(slow, 34)).toBeNull()
  })

  it("ends the show together with the ping", () => {
    const clock = new TripClock()
    for (let i = 0; i < 100; i++) clock.advance(0.1, slow)
    expect(clock.now).toBe(slow.roundTrip)
  })
})

describe("findings about the time", () => {
  it("needs the same way with ten times the rate", () => {
    expect(discoveriesOf([run()]).uselessRate).toBe(false)
    expect(discoveriesOf([run(), run({ rate: 100_000_000, distance: 100 })]).uselessRate).toBe(false)
    expect(discoveriesOf([run({ rate: 100_000_000 }), run()]).uselessRate).toBe(true)
    // Here the rate does matter: the modem takes longer to send than to wait.
    expect(discoveriesOf([run({ rate: 56_000 }), run()]).uselessRate).toBe(false)
  })

  it("finds when sending weighs more than travelling", () => {
    expect(discoveriesOf([run()]).slowToSend).toBe(false)
    expect(discoveriesOf([run({ rate: 56_000 })]).slowToSend).toBe(true)
    expect(discoveriesOf([run({ distance: 0.01, rate: 1_000_000_000 })]).slowToSend).toBe(true)
  })

  it("reaches another continent in time only by low satellites", () => {
    const farAndFast = (change: Partial<TripSettings>) => discoveriesOf([run({ distance: 10_000, ...change })]).farAndFast
    expect(farAndFast({ rate: 1_000_000_000 })).toBe(false)
    expect(farAndFast({ medium: "high" })).toBe(false)
    expect(farAndFast({ medium: "low" })).toBe(true)
    expect(farAndFast({ medium: "low", rate: 56_000 })).toBe(false)
    expect(farAndFast({ medium: "low", distance: 1000 })).toBe(false)
  })
})
