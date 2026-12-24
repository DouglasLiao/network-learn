import { describe, expect, it } from "vitest"

import { FAULTS, FEW_TESTS, TESTS, type FaultId, type TestId } from "@/constants/wifi"

import { clueBetween, HEALTHY, runTest, shuffledFaults, suspectsAfter, worldWith } from "./diagnosis"

const faults = FAULTS.map(({ id }) => id)
const tests = TESTS.map(({ id }) => id)
const outcomes = (fault: FaultId) => tests.map((test) => runTest(test, worldWith(fault)).outcome)
const suspects = (fault: FaultId, done: readonly TestId[]) =>
  suspectsAfter(done.map((test) => runTest(test, worldWith(fault))))

describe("tests", () => {
  it("all pass when nothing is wrong", () => {
    expect(tests.every((test) => runTest(test, HEALTHY).outcome === "ok")).toBe(true)
  })

  it("fail as each fault makes them fail", () => {
    expect(outcomes("dhcp")).toEqual(["ok", "no-route", "no-route", "no-route", "no-route"])
    // The DNS of the house is the router, in the same network, so the wrong exit does not stop it.
    expect(outcomes("gateway")).toEqual(["ok", "ok", "no-neighbor", "ok", "no-neighbor"])
    expect(outcomes("dns")).toEqual(["ok", "ok", "ok", "silence", "silence"])
    expect(outcomes("portal")).toEqual(["ok", "ok", "silence", "ok", "redirected"])
    expect(outcomes("provider")).toEqual(["ok", "ok", "silence", "silence", "silence"])
    expect(outcomes("site")).toEqual(["ok", "ok", "ok", "ok", "site-error"])
  })

  it("show the address and the exit of the notebook", () => {
    expect(runTest("address", worldWith("dhcp")).setup).toEqual({ address: "169.254.80.12", gateway: null })
    expect(runTest("address", worldWith("gateway")).setup?.gateway).toBe("192.168.0.254")
  })
})

describe("diagnosis", () => {
  it("suspects everything without tests, and only the right one with all of them", () => {
    expect(suspectsAfter([])).toEqual(faults)
    for (const fault of faults) expect(suspects(fault, tests)).toEqual([fault])
  })

  it("needs few tests, if well chosen", () => {
    for (const fault of faults) {
      const enough = tests.some((a) => tests.some((b) => suspects(fault, [a, b]).length === 1))
      expect(enough, `${fault} em ${FEW_TESTS} testes`).toBe(true)
    }
    expect(suspects("provider", ["address", "router"])).toHaveLength(4)
  })

  it("points to the test that proves a guess wrong, preferring what was seen", () => {
    expect(clueBetween("provider", "dns", ["name", "outside"])).toEqual({ test: "outside", seen: true })
    expect(clueBetween("provider", "dns", ["address"])).toEqual({ test: "outside", seen: false })
    for (const guess of faults) {
      for (const actual of faults) if (guess !== actual) expect(clueBetween(guess, actual, []).test).toBeDefined()
    }
  })

  it("deals every fault once", () => {
    expect([...shuffledFaults(1)].sort()).toEqual([...faults].sort())
    expect(shuffledFaults(1)).toEqual(shuffledFaults(1))
  })
})
