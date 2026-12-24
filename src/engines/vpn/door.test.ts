import { describe, expect, it } from "vitest"

import { ARRIVALS, ASSOCIATIONS } from "@/constants/vpn"

import { deliver, discard, inRange, mismatchOf, next, openWith, START, withWeb, type DoorState } from "./door"

/** Goes to the packet at some position of the round, throwing the others away. */
const reach = (position: number, state: DoorState = START) => {
  let current = state
  for (let i = 1; i < position; i++) current = next(discard(current))
  return current
}
const opened = (state: DoorState) => openWith(state, state.packet.spi)

it("compares addresses and ranges bit by bit", () => {
  expect(inRange("10.2.255.255", "10.2.0.0/16")).toBe(true)
  expect(inRange("10.3.0.0", "10.2.0.0/16")).toBe(false)
  expect(inRange("10.8.0.7", "10.8.0.7/32")).toBe(true)
  expect(inRange("10.8.0.8", "10.8.0.7/32")).toBe(false)
  expect(inRange("10.0.1.0", "10.0.0.0/23")).toBe(true)
  expect(inRange("203.0.113.1", "0.0.0.0/0")).toBe(true)
})

it("checks the source and the destination of the packet inside", () => {
  const [ana, branch] = ASSOCIATIONS
  expect(mismatchOf({ source: "10.8.0.7", destination: "10.0.0.5" }, ana)).toBeNull()
  // The address of someone else, coming through a tunnel that is not theirs.
  expect(mismatchOf({ source: "10.8.0.7", destination: "10.0.0.5" }, branch)).toBe("source")
  expect(mismatchOf({ source: "10.8.0.7", destination: "10.0.9.4" }, ana)).toBe("destination")
})

it("brings every kind of packet in a round", () => {
  const kinds = ARRIVALS.map((packet) => {
    const association = ASSOCIATIONS.find(({ spi }) => spi === packet.spi)
    return association ? mismatchOf(packet, association) : "unknown"
  })
  expect(kinds).toEqual([null, "source", "unknown", null, "destination"])
})

describe("opening", () => {
  it("only works with the keys that the SPI points to", () => {
    const wrong = openWith(START, ASSOCIATIONS[1].spi)
    expect(wrong).toMatchObject({ opened: null, tried: [ASSOCIATIONS[1].spi], ending: null })
    expect(openWith(wrong, START.packet.spi).opened).toBe(ASSOCIATIONS[0])
    // Nothing leaves the gateway before being opened.
    expect(deliver(wrong)).toBe(wrong)
  })

  it("never opens a packet of an unknown association", () => {
    const stranger = ASSOCIATIONS.reduce((state, { spi }) => openWith(state, spi), reach(3))
    expect(stranger).toMatchObject({ opened: null, tried: ASSOCIATIONS.map(({ spi }) => spi) })
    expect(discard(stranger)).toMatchObject({ ending: "unknown", right: 1, blocked: false })
  })
})

describe("deciding", () => {
  it("delivers what was agreed, and counts a good packet thrown away as a mistake", () => {
    expect(deliver(opened(START))).toMatchObject({ ending: "delivered", delivered: true, right: 1 })
    expect(discard(opened(START))).toMatchObject({ ending: "wasted", right: 0 })
    expect(discard(START)).toMatchObject({ ending: "wasted", right: 0 })
  })

  it("only blocks a forged packet if it is thrown away", () => {
    const forged = opened(reach(2))
    expect(discard(forged)).toMatchObject({ ending: "blocked", blocked: true })
    expect(deliver(forged)).toMatchObject({ ending: "intruder", blocked: false, delivered: false, passed: "http" })
  })

  it("deals with each packet once", () => {
    const done = deliver(opened(START))
    expect(deliver(done)).toBe(done)
    expect(discard(done)).toBe(done)
    expect(next(START)).toBe(START)
    expect(next(done)).toMatchObject({ count: 2, opened: null, ending: null, packet: { number: START.packet.number + 1 } })
  })
})

it("hides the request from the internal network only with HTTPS, after it was seen", () => {
  expect(deliver(opened(withWeb(START, "https")))).toMatchObject({ passed: "https", hidden: false })
  const seen = deliver(opened(START))
  // Changing the site does not change what went by.
  expect(withWeb(seen, "https")).toMatchObject({ passed: "http", hidden: false })
  const later = next(discard(next(discard(next(withWeb(seen, "https"))))))
  expect(deliver(opened(later))).toMatchObject({ passed: "https", hidden: true })
})
