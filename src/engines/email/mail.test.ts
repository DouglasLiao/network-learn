import { describe, expect, it } from "vitest"

import { QUEUE_LIMIT, RETRY } from "@/constants/email"

import { isQueueFull, send, START, toggleServer, wait, waitAfter } from "./mail"

const DAY = 24 * 60
const down = toggleServer(START)

describe("correio", () => {
  it("entrega na hora quando tudo está no ar", () => {
    const { state, steps } = send(START, "bia")
    expect(state.queue).toEqual([])
    expect(state.inbox).toEqual([{ id: 1, waited: 0 }])
    expect(steps.map(({ text }) => text)).toContain("354 Pode mandar")
    // Between the servers, the one that receives speaks first.
    expect(steps.find(({ from, to }) => [from, to].includes("inbox"))?.from).toBe("inbox")
  })

  it("devolve logo o que vai para uma caixa inexistente", () => {
    const { state, steps } = send(START, "typo")
    expect(state.inbox).toEqual([])
    expect(state.returned).toEqual([{ id: 1, to: "typo", reason: "unknown" }])
    expect(steps.map(({ text }) => text)).not.toContain("DATA")
    expect(steps.at(-1)?.to).toBe("ana")
  })

  it("guarda a mensagem e a entrega quando o servidor volta", () => {
    const waiting = send(down, "bia").state
    expect(waiting.queue).toEqual([{ id: 1, to: "bia", since: 0, attempts: 1, next: RETRY.first }])

    const { state } = wait(toggleServer(waiting), RETRY.first)
    expect(state.queue).toEqual([])
    expect(state.inbox).toEqual([{ id: 1, waited: RETRY.first }])
  })

  it("não tenta antes da hora", () => {
    const { state, steps } = wait(send(down, "bia").state, RETRY.first - 1)
    expect(state.queue[0].attempts).toBe(1)
    expect(steps).toEqual([])
  })

  it("espera cada vez mais, até um limite", () => {
    expect([1, 2, 3, 4, 5].map(waitAfter)).toEqual([30, 60, 120, 240, 240])
    // At 30, 90, 210, and then every 240 minutes.
    expect(wait(send(down, "bia").state, DAY).state.queue[0].attempts).toBe(1 + 3 + 5)
  })

  it("desiste depois de cinco dias", () => {
    let { state } = send(down, "bia")
    for (let day = 1; day < 5; day++) state = wait(state, DAY).state
    expect(state.queue).toHaveLength(1)
    const last = wait(state, DAY)
    expect(last.state.queue).toEqual([])
    expect(last.state.returned).toEqual([{ id: 1, to: "bia", reason: "expired" }])
    expect(last.steps.at(-1)?.to).toBe("ana")
  })

  it("entrega várias numa só conexão, e só devolve as que falham", () => {
    const { state, steps } = wait(toggleServer(send(send(down, "bia").state, "typo").state), RETRY.first)
    expect(state.inbox.map(({ id }) => id)).toEqual([1])
    expect(state.returned.map(({ id }) => id)).toEqual([2])
    expect(steps.filter(({ text }) => text.startsWith("EHLO"))).toHaveLength(1)
  })

  it("para de aceitar quando a fila enche", () => {
    let state = down
    for (let i = 0; i < QUEUE_LIMIT; i++) state = send(state, "bia").state
    expect(isQueueFull(state)).toBe(true)
    expect(send(state, "bia")).toEqual({ state, steps: [] })
  })
})
