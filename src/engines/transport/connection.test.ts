import { describe, expect, it } from "vitest"

import { SEGMENT_SIZE } from "@/constants/transport"

import { segmentsFor, TcpConnection } from "./connection"

function run(connection: TcpConnection, done: () => boolean, limit = 500) {
  while (!done()) {
    if (connection.now > limit) throw new Error("condition never met")
    connection.advance(0.05)
  }
}

describe("opening", () => {
  it("waits for the reader between messages, with the clock stopped", () => {
    const connection = new TcpConnection({ size: 5 })
    connection.advance(10)
    expect(connection).toMatchObject({ state: "closed", now: 0 })

    connection.step()
    expect(connection.control).toMatchObject({ flags: "SYN", from: "client", ack: null })
    connection.step()
    expect(connection.control?.flags).toBe("SYN")
    connection.advance(10)
    expect(connection).toMatchObject({ opened: 1, now: 0.5, waiting: true })

    connection.step()
    expect(connection.control).toMatchObject({ flags: "SYN-ACK", from: "server", ack: 1001 })
    connection.advance(10)
    connection.step()
    expect(connection.control).toMatchObject({ flags: "ACK", seq: 1001, ack: 5001 })
    connection.advance(0.5)
    expect(connection).toMatchObject({ state: "open", openedByHand: true, now: 1.5 })
  })

  it("can go through without stopping, which does not count as done by hand", () => {
    const connection = new TcpConnection({ size: 5 })
    connection.openAtOnce()
    connection.advance(1.5)
    expect(connection).toMatchObject({ state: "open", openedByHand: false })
  })
})

describe("transfer and closing", () => {
  it.each([0, 0.1])("delivers the whole file and closes, with a loss rate of %d", (lossRate) => {
    const size = segmentsFor(150)
    const connection = new TcpConnection({ size, lossRate, seed: 3 })
    connection.openAtOnce()
    run(connection, () => connection.state === "closing")
    expect(connection.transfer.expected).toBe(size)
    expect(connection.transfer.nextSeq).toBe(size)
    expect(connection.transfer.retransmissions > 0).toBe(lossRate > 0)
    // The FIN takes the sequence number after the last byte.
    expect(connection.control).toMatchObject({ flags: "FIN", seq: 1001 + size * SEGMENT_SIZE })

    run(connection, () => connection.state === "finished")
    const { now } = connection
    connection.advance(10)
    expect(connection.now).toBe(now)
  })

  it("takes longer when something is lost", () => {
    const timeWith = (lose: boolean) => {
      const connection = new TcpConnection({ size: 60 })
      connection.openAtOnce()
      run(connection, () => connection.transfer.cwnd >= 9)
      if (lose) connection.transfer.loseNextSegment()
      run(connection, () => connection.state === "finished")
      return connection.now
    }
    expect(timeWith(true)).toBeGreaterThan(timeWith(false))
  })
})

it("rounds a file up to whole segments", () => {
  expect([1, 1.46, 30].map(segmentsFor)).toEqual([1, 1, 21])
})
