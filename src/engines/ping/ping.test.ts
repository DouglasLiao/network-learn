import { describe, expect, it } from "vitest"

import { ECHO_FIELDS, type EchoFieldId } from "@/constants/ping"
import { internetChecksum } from "@/engines/arrival/checksums"
import { createRandom } from "@/engines/random"

import { judgeReply, REQUEST, writeReply } from "./echo"
import { sendProbe, summarize, type Probe } from "./probe"

const steady = () => 0.999
const send = (probe: Partial<Probe>, loss = 0, random: () => number = steady) =>
  sendProbe({ target: "shop", ttl: 8, method: "echo", ...probe }, loss, random)

describe("probe", () => {
  it("goes to the server and back, losing one of its time to live at each router", () => {
    const { legs, outcome } = send({})
    expect(legs).toHaveLength(10)
    expect(legs.slice(0, 5).map(({ ttl }) => ttl)).toEqual([8, 7, 6, 5, 4])
    expect(legs.at(-1)).toMatchObject({ kind: "reply", from: "home", to: "client" })
    expect(outcome).toEqual({ result: "answered", from: "server", time: 66, ttl: 60 })
  })

  it.each([
    [1, { result: "exceeded", from: "home" }],
    [2, { result: "exceeded", from: "provider" }],
    [3, { result: "silence" }],
    [4, { result: "exceeded", from: "border" }],
    [5, { result: "answered", from: "server" }],
  ] as const)("with a time to live of %i, gets the answer of that hop", (ttl, expected) => {
    expect(send({ ttl }).outcome).toMatchObject(expected)
  })

  it("tells a silent server from an address without owner", () => {
    expect(send({ target: "quiet" }).outcome).toEqual({ result: "silence" })
    expect(send({ target: "quiet", method: "tcp" }).outcome).toMatchObject({ result: "answered" })
    expect(send({ target: "nobody" }).outcome).toMatchObject({ result: "unreachable", from: "border" })
    expect(send({ target: "nobody", ttl: 4 }).outcome).toMatchObject({ result: "exceeded", from: "border" })
    expect(send({ target: "nobody", ttl: 3 }).outcome).toEqual({ result: "silence" })
  })

  it("loses about as many packets as asked, on the way there or back", () => {
    const random = createRandom(7)
    const outcomes = Array.from({ length: 2000 }, () => send({}, 0.2, random).outcome)
    // Both ways cross the bad link: 1 - 0.8².
    expect(summarize(outcomes).loss).toBeGreaterThan(32)
    expect(summarize(outcomes).loss).toBeLessThan(40)
    const { legs } = send({}, 1, () => 0)
    expect(legs.at(-1)).toMatchObject({ lost: true, from: "home", to: "provider" })
  })

  it("sums up only what was answered", () => {
    expect(summarize([])).toEqual({ sent: 0, received: 0, loss: 0, average: null })
    expect(summarize([send({}).outcome, { result: "silence" }])).toEqual({ sent: 2, received: 1, loss: 50, average: 66 })
  })
})

describe("echo reply", () => {
  const right: readonly EchoFieldId[] = ["addresses", "type", "checksum"]
  const judge = (...fields: readonly EchoFieldId[]) => judgeReply(new Set(fields))

  it("is accepted with exactly the three needed changes", () => {
    const fields = ECHO_FIELDS.map(({ id }) => id)
    const accepted = Array.from({ length: 2 ** fields.length }, (_, mask) => fields.filter((_, i) => mask & (1 << i)))
      .filter((changes) => judge(...changes) === "accepted")
    expect(accepted).toEqual([right])
  })

  it("names what is wrong", () => {
    expect(judge()).toBe("to-itself")
    expect(judge("addresses")).toBe("still-request")
    expect(judge("addresses", "type")).toBe("damaged")
    expect(judge(...right, "identifier")).toBe("stranger")
    expect(judge(...right, "sequence")).toBe("out-of-order")
    expect(judge(...right, "data")).toBe("altered")
  })

  it("has real checksums", () => {
    expect(internetChecksum(REQUEST)).toBe(0)
    expect(internetChecksum(writeReply(new Set(right)))).toBe(0)
  })
})
