import { describe, expect, it } from "vitest"

import { ARP_LIFETIME, BROADCAST_MAC, LAN_HOSTS, type NeighborTarget } from "@/constants/ping"

import { findingsOf, isNeighbor, knownNeighbors, nextHopTo, ping, START, toggleTv, wait, type LanState } from "./neighbors"

const pingAll = (state: LanState, ...targets: readonly NeighborTarget[]) =>
  targets.reduce((current, target) => ping(current, target).state, state)
const lastOf = ({ pings }: LanState) => pings.at(-1)

describe("ARP", () => {
  it("tells neighbors from addresses of other networks", () => {
    expect(isNeighbor("192.168.0.255")).toBe(true)
    expect(isNeighbor("192.168.1.1")).toBe(false)
    expect(nextHopTo("192.168.0.99")).toBe("192.168.0.99")
    expect(nextHopTo("192.0.2.10")).toBe(LAN_HOSTS.router.address)
  })

  it("asks everybody, and only the owner answers", () => {
    const { state, steps } = ping(START, "tv")
    expect(steps[0].frame).toMatchObject({ to: BROADCAST_MAC, type: "ARP" })
    expect(steps[0].flights.map(({ path }) => path.at(-1))).toEqual(["phone", "tv", "router"])
    expect(steps[1].flights).toEqual([{ path: ["tv", "switch", "you"], tone: "arp" }])
    expect(knownNeighbors(state)).toEqual([{ ...LAN_HOSTS.tv, learned: 0 }])
    expect(lastOf(state)).toMatchObject({ asked: true, result: "answered", time: 1.2 })
  })

  it("does not ask again while it remembers", () => {
    const first = pingAll(START, "tv")
    const second = ping(first, "tv")
    expect(second.steps[0]).toMatchObject({ title: "known", detail: "neighbor" })
    expect(second.steps.map(({ frame }) => frame.type)).toEqual(["IPv4", "IPv4"])
    expect(lastOf(second.state)).toMatchObject({ asked: false, time: 0.6 })
    // The first ping took one second, and using an entry does not renew it.
    expect(knownNeighbors(wait(first, ARP_LIFETIME - 2))).toHaveLength(1)
    expect(knownNeighbors(wait(first, ARP_LIFETIME - 1))).toHaveLength(0)
  })

  it("puts the MAC of the router and the IP of the site in what goes outside", () => {
    const { steps, state } = ping(START, "shop")
    const leaving = steps.find(({ frame }) => frame.type === "IPv4")?.frame
    expect(leaving).toMatchObject({
      to: LAN_HOSTS.router.mac,
      content: { id: "echo", from: "192.168.0.10", to: "192.0.2.10" },
    })
    expect(knownNeighbors(state).map(({ address }) => address)).toEqual([LAN_HOSTS.router.address])
    expect(lastOf(pingAll(state, "blog"))).toMatchObject({ asked: false, result: "answered" })
  })

  it("never sends the ping to an address without owner", () => {
    const { steps, state } = ping(START, "nobody")
    expect(steps.map(({ title }) => title)).toEqual(["question", "insists", "insists", "nobody"])
    expect(steps.every(({ frame }) => frame.type === "ARP")).toBe(true)
    expect(lastOf(state)).toMatchObject({ result: "unreachable", time: null })
    expect(knownNeighbors(state)).toEqual([])
    expect(state.now).toBe(3)
  })

  it("gives two different messages about the same device turned off", () => {
    const off = toggleTv(pingAll(START, "tv"))
    const silent = pingAll(off, "tv")
    expect(lastOf(silent)?.result).toBe("silence")
    expect(findingsOf(silent.pings).bothSilences).toBe(false)
    const forgotten = pingAll(wait(silent, ARP_LIFETIME), "tv")
    expect(lastOf(forgotten)?.result).toBe("unreachable")
    expect(findingsOf(forgotten.pings).bothSilences).toBe(true)
  })
})

describe("findings about ARP", () => {
  const findings = (...targets: readonly NeighborTarget[]) => findingsOf(pingAll(START, ...targets).pings)

  it("needs the same neighbor twice to save a question", () => {
    expect(findings("tv", "phone").saved).toBe(false)
    expect(findings("shop", "shop").saved).toBe(false)
    expect(findings("tv", "phone", "tv").saved).toBe(true)
  })

  it("needs two sites for one question", () => {
    expect(findings("shop", "shop").shared).toBe(false)
    expect(findings("shop", "blog").shared).toBe(true)
    const late = pingAll(wait(pingAll(START, "shop"), ARP_LIFETIME), "blog")
    expect(findingsOf(late.pings).shared).toBe(false)
  })

  it("does not take an address without owner for the TV", () => {
    const state = pingAll(toggleTv(pingAll(START, "tv")), "tv", "nobody")
    expect(findingsOf(state.pings).bothSilences).toBe(false)
  })
})
