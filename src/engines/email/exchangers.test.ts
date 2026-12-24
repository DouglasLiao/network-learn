import { describe, expect, it } from "vitest"

import { candidates, deliver, dropperOf, START, type RouteState } from "./exchangers"

const hostsOf = (state: RouteState) => state.delivered.map(({ host }) => host)
const with_ = (change: Partial<RouteState>): RouteState => ({ ...START, ...change })
const mainDown = with_({ up: { main: false, backup: true, site: true } })
const allDown = with_({ up: { main: false, backup: false, site: true } })

describe("escolha do servidor pelo MX", () => {
  it("começa pelo menor número", () => {
    expect(candidates(START, 0.9)).toEqual(["main", "backup"])
    expect(candidates(with_({ preference: { main: 30, backup: 20 } }), 0.1)).toEqual(["backup", "main"])
  })

  it("entrega ao principal quando ele atende", () => {
    const { state, steps } = deliver(START, 1)
    expect(state.delivered).toEqual([{ host: "main", fallback: false, drawn: false }])
    expect(steps[1]).toMatchObject({ line: "mx", values: { records: "10 correio1, 20 correio2" } })
  })

  it("passa ao reserva quando o principal não atende", () => {
    const { state } = deliver(mainDown, 1)
    expect(state.delivered).toEqual([{ host: "backup", fallback: true, drawn: false }])
    expect(state.droppedPackets).toBe(1)
  })

  it("divide a carga entre prioridades iguais", () => {
    const { state } = deliver(with_({ preference: { main: 20, backup: 20 } }), 6)
    expect(new Set(hostsOf(state))).toEqual(new Set(["main", "backup"]))
    expect(state.delivered.every(({ drawn }) => drawn)).toBe(true)
    // Over many letters, neither gets much more than the other.
    const many = hostsOf(deliver(with_({ preference: { main: 20, backup: 20 } }), 400).state)
    expect(many.filter((host) => host === "main").length / 400).toBeCloseTo(0.5, 1)
  })

  it("um empate com um deles fora do ar não conta como divisão", () => {
    const { state } = deliver({ ...mainDown, preference: { main: 10, backup: 10 } }, 6)
    expect(new Set(hostsOf(state))).toEqual(new Set(["backup"]))
    // The dead one is tried a single time for the whole queue.
    expect(state.droppedPackets).toBe(1)
  })

  it("sem MX, usa o endereço do domínio", () => {
    expect(hostsOf(deliver(with_({ published: false }), 1).state)).toEqual(["site"])
  })

  it("com MX, nunca usa o endereço do domínio", () => {
    const { state } = deliver(allDown, 1)
    expect(state.delivered).toEqual([])
    expect(state.queue).toBe(1)
  })
})

describe("o caminho até ele", () => {
  it("o cabo cortado isola a loja, mas não o reserva, que está em outra rede", () => {
    const cut = with_({ cable: false })
    expect(dropperOf(cut, "main")).toBe("near")
    expect(dropperOf(cut, "site")).toBe("near")
    expect(dropperOf(cut, "backup")).toBeNull()
    expect(hostsOf(deliver(cut, 1).state)).toEqual(["backup"])
  })

  it("o último roteador descarta o pacote para um servidor desligado", () => {
    expect(dropperOf(mainDown, "main")).toBe("far")
  })

  it("a rede perde pacotes, e o servidor não perde mensagens", () => {
    const waiting = deliver(allDown, 2).state
    expect(waiting).toMatchObject({ queue: 2, droppedPackets: 2 })
    const { state } = deliver({ ...waiting, up: START.up }, 1)
    expect(state.queue).toBe(0)
    expect(state.delivered).toHaveLength(3)
  })

  it("sem nada a entregar, nem consulta o DNS", () => {
    expect(deliver(START, 0).steps).toEqual([])
  })
})
