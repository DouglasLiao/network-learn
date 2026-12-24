import { describe, expect, it } from "vitest"

import type { FilterMessage, FilterTestId, RuleAction } from "@/constants/ping"

import { admit, runTest, START, withRule } from "./filter"

type Rules = Partial<Record<FilterMessage, RuleAction>>
const under = (rules: Rules) =>
  (Object.entries(rules) as [FilterMessage, RuleAction][]).reduce((state, rule) => withRule(state, ...rule), START)
const run = (rules: Rules, ...tests: readonly FilterTestId[]) =>
  tests.reduce((state, test) => runTest(state, test).state, under(rules))

describe("limit", () => {
  it("lets a burst in, and then what the time allows", () => {
    const together = admit("limit", Array.from({ length: 8 }, () => 0))
    expect(together.filter(Boolean)).toHaveLength(5)
    // One per second is under the limit, so ordinary pings never notice it.
    expect(admit("limit", [0, 1, 2, 3, 4, 5, 6, 7])).not.toContain(false)
  })

  it("holds a flood without silencing the server", () => {
    expect(run({}, "flood").reports.flood).toEqual({ passed: 1000 })
    expect(run({ request: "block" }, "flood")).toMatchObject({ reports: { flood: { passed: 0 } }, contained: false })
    const { reports, contained } = run({ request: "limit" }, "flood")
    expect(reports.flood?.passed).toBeGreaterThan(5)
    expect(reports.flood?.passed).toBeLessThanOrEqual(15)
    expect(contained).toBe(true)
  })

  it("does not hide the network from a sweep", () => {
    expect(run({}, "sweep").reports.sweep).toEqual({ found: 5 })
    expect(run({ request: "limit" }, "sweep").reports.sweep).toEqual({ found: 2 })
    expect(run({ request: "block" }, "sweep").reports.sweep).toEqual({ found: 0 })
  })
})

describe("warnings of the network", () => {
  it("make the server send smaller packets", () => {
    expect(run({ request: "block" }, "page").reports.page).toEqual({ delivered: true, size: 1400 })
    const texts = (rules: Rules) => runTest(under(rules), "page").steps.map(({ title, detail }) => `${title}: ${detail}`)
    expect(texts({})).toEqual(["opens: opens", "sends: dropped", "tooBig: warned", "shrinks: fits"])
    expect(texts({ tooBig: "block" }).slice(3)).toEqual([
      "resends: dropped",
      "tooBig: unwarned",
      "resends: dropped",
      "tooBig: unwarned",
    ])
    const { state, steps } = runTest(under({ tooBig: "block" }), "page")
    expect(state).toMatchObject({ reports: { page: { delivered: false, size: 1500 } }, stuck: true })
    expect(steps.filter(({ flights }) => flights[0].tone === "page" && flights[0].lost)).toHaveLength(3)
  })

  it("draw the route, one line for each message that gets in", () => {
    const hops = (rules: Rules) => run(rules, "route").reports.route?.hops
    expect(hops({})).toEqual(["provider", "transit", "outside"])
    expect(hops({ expired: "block" })).toEqual([null, null, "outside"])
    expect(hops({ reply: "block" })).toEqual(["provider", "transit", null])
  })
})

describe("balance", () => {
  const tests = ["sweep", "page", "route"] as const

  it("needs requests blocked and everything else allowed", () => {
    expect(run({ request: "block" }, ...tests).balanced).toBe(true)
    expect(run({}, ...tests).balanced).toBe(false)
    expect(run({ request: "limit" }, ...tests).balanced).toBe(false)
    for (const message of ["reply", "tooBig", "expired"] as const) {
      expect(run({ request: "block", [message]: "block" }, ...tests).balanced).toBe(false)
    }
  })

  it("needs the three tests under the same policy", () => {
    const partial = run({ request: "block" }, "sweep", "page")
    expect(partial.balanced).toBe(false)
    const changed = runTest(withRule(partial, "reply", "allow"), "route").state
    expect(changed.balanced).toBe(false)
  })
})
