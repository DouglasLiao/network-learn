import { crc32 as zlibCrc32 } from "node:zlib"
import { describe, expect, it } from "vitest"

import { DEFECTS, LAYER_ORDER, type Defect } from "@/constants/arrival"

import { crc32, internetChecksum } from "./checksums"
import { accept, currentLayer, next, refuse, startDesk, type DeskState } from "./desk"
import { buildFrame, inspect, layoutOf } from "./frame"

/** Field that should be blamed for each defect. */
const FAULTS: Record<Exclude<Defect, "none">, string> = {
  "frame-check": "eth-check",
  "other-machine": "eth-destination",
  "header-checksum": "ip-check",
  "other-address": "ip-destination",
  "segment-checksum": "tcp-check",
  "closed-port": "tcp-port",
  duplicate: "tcp-sequence",
  "missing-page": "http-path",
  "missing-host": "http-host",
}

const faultsOf = (defect: Defect) => {
  const layers = inspect(buildFrame(defect))
  return LAYER_ORDER.flatMap((id) => layers[id].filter(({ ok }) => !ok).map((field) => field.id))
}

describe("checksums", () => {
  it("matches a known IPv4 header", () => {
    const header = "4500007300004000401100 00c0a80001c0a800c7".replace(" ", "")
    expect(internetChecksum(Uint8Array.from(Buffer.from(header, "hex")))).toBe(0xb861)
  })

  it("computes the same CRC-32 as zlib", () => {
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926)
    const frame = buildFrame("none")
    expect(crc32(frame)).toBe(zlibCrc32(frame))
  })
})

describe("frame", () => {
  it("has nothing wrong unless asked to", () => {
    expect(faultsOf("none")).toEqual([])
  })

  it.each(Object.entries(FAULTS))("%s first shows up in %s", (defect, fault) => {
    expect(faultsOf(defect as Defect)[0]).toBe(fault)
  })

  it("hides one single fault, except when the data itself was damaged", () => {
    const damaged: readonly Defect[] = ["frame-check", "segment-checksum"]
    for (const defect of DEFECTS) {
      if (defect !== "none" && !damaged.includes(defect)) expect(faultsOf(defect)).toHaveLength(1)
    }
  })

  it("assigns every byte to exactly one layer", () => {
    const frame = buildFrame("none")
    const owners = new Uint8Array(frame.length)
    for (const range of Object.values(layoutOf(frame)).flat()) {
      for (let i = range[0]; i < range[1]; i++) owners[i]++
    }
    expect(owners.every((count) => count === 1)).toBe(true)
  })
})

/** Plays the current packet without mistakes. */
function solve(state: DeskState): DeskState {
  let current = state
  while (!current.verdict) {
    const fault = current.layers[currentLayer(current)].find(({ ok }) => !ok)
    current = fault ? refuse(current, fault.id) : accept(current)
  }
  return current
}

describe("desk", () => {
  it("opens a good packet down to the request", () => {
    let state = startDesk()
    for (let i = 0; i < 4; i++) state = accept(state)
    expect(state).toMatchObject({ opened: 4, solved: ["none"], streak: 1, verdict: { correct: true, fault: null } })
    expect(accept(state)).toBe(state)
  })

  it("counts refusing a good packet or opening a bad one as mistakes", () => {
    const refused = refuse(startDesk(), "eth-check")
    expect(refused).toMatchObject({ streak: 0, solved: [], verdict: { correct: false, fault: null } })
    const second = next(solve(startDesk()))
    expect(second.defect).toBe("frame-check")
    expect(refuse(second, "eth-destination").verdict?.correct).toBe(false)
    expect(accept(second)).toMatchObject({ streak: 0, verdict: { correct: false, fault: { layer: "eth" } } })
  })

  it("covers every defect, brings back the missed ones and then repeats", () => {
    let state = next(refuse(startDesk(), "eth-check"))
    for (let i = 0; i < DEFECTS.length; i++) state = next(solve(state))
    expect([...state.solved].sort()).toEqual([...DEFECTS].sort())
    expect(state).toMatchObject({ streak: DEFECTS.length, defect: "none", number: DEFECTS.length + 2 })
    expect(state.layersSolved).toHaveLength(4)
  })
})
