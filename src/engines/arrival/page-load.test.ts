import { describe, expect, it } from "vitest"

import { FIRST_VISIT, SHUFFLED_STEPS, STEP_IDS } from "@/constants/page-load"

import { loadPage } from "./page-load"

describe("page load", () => {
  it("adds up every step of a first visit", () => {
    const { steps, total, messages } = loadPage(FIRST_VISIT)
    expect(steps.map(({ duration }) => duration)).toEqual([8, 4, 160, 100, 100, 130])
    expect(total).toBe(502)
    expect(messages.reduce((sum, { duration }) => sum + duration, 0)).toBe(total)
    steps.slice(1).forEach(({ start }, i) => expect(start).toBe(steps[i].start + steps[i].duration))
  })

  it("always goes and comes back before the next question", () => {
    const { messages } = loadPage(FIRST_VISIT)
    messages.forEach(({ from, to }, i) => expect(i % 2 === 0 ? from : to).toBe("client"))
  })

  it("skips what the computer already has", () => {
    const skipped = (change: object) =>
      loadPage({ ...FIRST_VISIT, ...change }).steps.filter(({ skipped }) => skipped).map(({ id }) => id)
    expect(skipped({ joined: true })).toEqual(["dhcp", "arp"])
    expect(skipped({ resolved: true })).toEqual(["dns"])
    expect(skipped({ connected: true })).toEqual(["dns", "tcp", "tls"])
    expect(loadPage({ roundTrip: 100, joined: true, resolved: true, connected: true }).total).toBe(130)
  })

  it("takes more than one change to halve the time of a first visit", () => {
    const half = loadPage(FIRST_VISIT).total / 2
    expect(loadPage({ ...FIRST_VISIT, resolved: true }).total).toBeGreaterThan(half)
    expect(loadPage({ ...FIRST_VISIT, joined: true }).total).toBeGreaterThan(half)
    expect(loadPage({ ...FIRST_VISIT, resolved: true, roundTrip: 50 }).total).toBeLessThan(half)
  })

  it("offers every piece, out of order", () => {
    expect([...SHUFFLED_STEPS].sort()).toEqual([...STEP_IDS].sort())
    expect(SHUFFLED_STEPS).not.toEqual(STEP_IDS)
  })
})
