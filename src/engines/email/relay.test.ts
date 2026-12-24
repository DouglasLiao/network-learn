import { describe, expect, it } from "vitest"

import { advance, cut, follow, isDelivered, LINES, nextHop, START, zoneAt, type RelayState } from "./relay"

const after = (state: RelayState, lines: number) => {
  for (let i = 0; i < lines; i++) state = advance(state).state
  return state
}
/** Lets everything go on without another failure. */
const settle = (state: RelayState) => {
  while (!isDelivered(state)) state = follow(state).state
  return state
}
/** The message already at the server of the sender. */
const HALFWAY = follow(START).state

describe("uma conexão por trecho", () => {
  it("entrega uma cópia, com duas conexões", () => {
    const state = settle(START)
    expect(state.copies).toEqual({ ana: 0, outbox: 0, inbox: 1 })
    expect(state.connections).toBe(2)
    expect(state.minutes).toBe(0)
    expect(advance(state)).toEqual({ state, steps: [] })
  })

  it("quem envia só esquece depois do 250", () => {
    expect(after(START, 8).copies).toEqual({ ana: 1, outbox: 0, inbox: 0 })
    expect(after(START, 9).copies).toEqual({ ana: 1, outbox: 1, inbox: 0 })
    expect(after(START, 10).copies).toEqual({ ana: 0, outbox: 1, inbox: 0 })
  })

  it("nunca perde a mensagem e só a repete no intervalo entre o ponto e o 250", () => {
    for (const start of [START, HALFWAY]) {
      for (let lines = 1; lines < LINES.length; lines++) {
        const { copies } = settle(cut(after(start, lines)))
        expect(copies, `corte depois de ${lines} linhas`).toEqual({ ana: 0, outbox: 0, inbox: zoneAt(lines) === "gap" ? 2 : 1 })
      }
    }
  })

  it("espera antes de tentar de novo, mas não atrasa o que já foi aceito", () => {
    expect(settle(cut(after(HALFWAY, 3))).minutes).toBe(30)
    expect(settle(cut(after(HALFWAY, 10))).minutes).toBe(0)
  })

  it("o outro trecho não espera por uma falha que não é dele", () => {
    const state = cut(after(START, 9))
    expect(nextHop(state)).toBe(1)
    expect(follow(state).state).toMatchObject({ copies: { ana: 1, outbox: 0, inbox: 1 }, minutes: 0 })
  })

  it("cada linha leva o estado de quando saiu", () => {
    const { steps } = follow(START)
    expect(steps).toHaveLength(LINES.length)
    expect(steps.map(({ before }) => before.open?.heard)).toEqual(LINES.map((_, i) => i))
    // A cut during a line loses that line.
    expect(settle(cut(steps[9].before)).copies.inbox).toBe(2)
  })

  it("sem conexão não há o que cortar", () => {
    expect(cut(START)).toBe(START)
  })
})
