import { describe, expect, it } from "vitest"

import { DOWNLOADS, REPEATED_SHARE, STACK_ONE_WAY, STACK_RATE, STACK_RATIOS, STACK_SIZE, TCP_RULES } from "@/constants/vpn"

import { deliveredAt, download, hasCollapse, hasTie, twinOf, type RunRecord, type StackSettings } from "./stacked"
import { Agenda, TcpReceiver, TcpSender } from "./tcp"

const record = (settings: StackSettings, id = 1): RunRecord => ({ ...settings, id, run: download(settings) })

describe("a TCP connection", () => {
  /** Sends over a perfect network, except for the crossings listed as lost. */
  function send(size: number, lost: readonly number[] = []) {
    const agenda = new Agenda()
    const receiver = new TcpReceiver<number>()
    const sent: { seq: number, again: boolean, time: number }[] = []
    const got: number[] = []
    const sender = new TcpSender(agenda, () => size, (seq, again) => {
      sent.push({ seq, again, time: agenda.now })
      if (lost.includes(sent.length - 1)) return
      agenda.at(agenda.now + 0.1, () => {
        got.push(...(receiver.receive(seq, seq) ?? []))
        const { expected } = receiver
        agenda.at(agenda.now + 0.1, () => sender.acknowledge(expected))
      })
    })
    sender.pump()
    agenda.runUntil(() => got.length === size)
    return { sent, got, sender, total: agenda.now }
  }

  it("doubles what it sends on every round trip", () => {
    const { sent } = send(3 + 6 + 12)
    expect([0, 0.2, 0.4].map((time) => sent.filter((one) => Math.abs(one.time - time) < 0.01).length)).toEqual([3, 6, 12])
  })

  it("resends one gap after three duplicates, without waiting for the timer", () => {
    const { sent, got, sender } = send(60, [10])
    expect(got).toEqual(Array.from({ length: 60 }, (_, i) => i))
    expect(sent.filter(({ again }) => again).map(({ seq }) => seq)).toEqual([10])
    expect(sender.timeouts).toBe(0)
  })

  it("waits twice as long after each timeout in a row", () => {
    const { sent, sender } = send(1, [0, 1])
    expect(sent.map(({ time }) => time)).toEqual([0, TCP_RULES.minTimeout, 3 * TCP_RULES.minTimeout])
    expect(sender.timeouts).toBe(2)
  })

  it("lowers the threshold only on the first of several timeouts of the same segment", () => {
    // The first round trip opens the window to 6. Then everything is lost, and the first gap is lost again.
    const { sent, sender } = send(40, [3, 4, 5, 6, 7, 8, 9])
    expect(sender.timeouts).toBe(2)
    // From 1 segment, the window doubles up to a threshold of 3. With a threshold of 2 it would open more slowly.
    const restart = sent[10].time
    const inRound = (round: number) => sent.filter(({ time }) => Math.abs(time - restart - 0.2 * round) < 0.01).length
    expect([0, 1, 2].map(inRound)).toEqual([1, 2, 3])
  })
})

describe("one TCP inside another", () => {
  it.each(DOWNLOADS)("costs almost nothing without losses ($label)", ({ id: downloads }) => {
    const udp = download({ carrier: "udp", loss: 0, downloads })
    const tcp = download({ carrier: "tcp", loss: 0, downloads })
    expect(tcp.total / udp.total).toBeLessThanOrEqual(STACK_RATIOS.tie)
    expect([udp, tcp].map(({ repeated, resentInside, resentByTunnel }) => repeated + resentInside + resentByTunnel)).toEqual([0, 0])
    // Never faster than the link.
    expect(udp.total).toBeGreaterThan(STACK_SIZE / STACK_RATE + STACK_ONE_WAY - 0.02)
  })

  it("hides every loss from the downloads, which resend for nothing", () => {
    const { trips, resentByTunnel, resentInside, repeated } = download({ carrier: "tcp", loss: 3, downloads: "4" })
    expect(resentByTunnel).toBeGreaterThanOrEqual(trips.filter(({ lost }) => lost).length)
    // Up to the ones still on the way when the last file was complete.
    expect(resentInside - repeated).toBeLessThan(STACK_SIZE / 20)
    expect(repeated).toBeGreaterThan(STACK_SIZE * REPEATED_SHARE)
    expect(download({ carrier: "udp", loss: 3, downloads: "4" })).toMatchObject({ resentByTunnel: 0 })
  })

  // The seed on screen shows the usual case, not a lucky one.
  it("collapses with several downloads, but not with a single one, whatever the luck", () => {
    const seeds = Array.from({ length: 40 }, (_, i) => i + 1)
    const mean = (settings: StackSettings) =>
      seeds.reduce((sum, seed) => sum + download(settings, seed).total, 0) / seeds.length
    const slowdown = (downloads: "1" | "4") =>
      mean({ carrier: "tcp", loss: 3, downloads }) / mean({ carrier: "udp", loss: 3, downloads })
    expect(slowdown("1")).toBeLessThan(1.15)
    expect(slowdown("4")).toBeGreaterThan(2.5)
  })

  it("delivers every part once, in the order of each file", () => {
    for (const carrier of ["udp", "tcp"] as const) {
      const run = download({ carrier, loss: 5, downloads: "4" })
      expect(run.delivered).toHaveLength(STACK_SIZE)
      expect(run.delivered).toEqual([...run.delivered].sort((a, b) => a - b))
      expect(deliveredAt(run, 0)).toBe(0)
      expect(deliveredAt(run, run.total)).toBe(100)
      for (const { written, leaves, arrives, freed } of run.pieces) {
        expect(leaves).toBeGreaterThanOrEqual(written)
        expect(arrives).toBeGreaterThan(leaves === Infinity ? 0 : leaves)
        expect(freed).toBeGreaterThanOrEqual(arrives === Infinity ? 0 : arrives)
      }
    }
  })
})

it("only compares runs over the same network", () => {
  const udp = record({ carrier: "udp", loss: 3, downloads: "4" })
  const tcp = record({ carrier: "tcp", loss: 3, downloads: "4" }, 2)
  expect(twinOf(tcp, [udp, tcp])).toBe(udp)
  expect(hasCollapse([udp, tcp])).toBe(true)
  expect(hasTie([udp, tcp])).toBe(false)

  const calm = record({ carrier: "udp", loss: 0, downloads: "4" }, 3)
  expect(twinOf(tcp, [calm, tcp])).toBeUndefined()
  expect(hasCollapse([calm, tcp])).toBe(false)
  expect(hasTie([calm, record({ carrier: "tcp", loss: 0, downloads: "4" }, 4)])).toBe(true)
  // A single download hardly suffers.
  expect(hasCollapse([record({ carrier: "udp", loss: 3, downloads: "1" }), record({ carrier: "tcp", loss: 3, downloads: "1" })])).toBe(false)
})
