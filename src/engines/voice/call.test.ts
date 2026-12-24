import { describe, expect, it } from "vitest"

import { CALLER_ADDRESS, PHONE_PLACES } from "@/constants/voice"

import { answer, commonFormat, dial, hangUp, move, refuse, START, withFormats, type CallStep } from "./call"

const messages = (steps: readonly CallStep[]) => steps.map(({ message }) => message)

describe("ligação por SIP", () => {
  it("toca, é atendida e segue direto entre os telefones", () => {
    const ringing = dial(START)
    expect(ringing.state.phase).toBe("ringing")
    expect(messages(ringing.steps)).toEqual(["invite", "trying", "invite", "ringing", "ringing"])
    expect(ringing.steps[0]).toMatchObject({ note: "wantToTalk", values: { address: CALLER_ADDRESS } })

    const { state, steps } = answer(ringing.state)
    expect(state).toMatchObject({ phase: "talking", codec: "Opus", answeredAt: ["home"] })
    expect(steps.at(-1)).toMatchObject({ from: "ana", to: "beto", message: "ack" })
    expect(steps[0]).toMatchObject({ note: "answered", values: { codec: "Opus", address: PHONE_PLACES.home.address } })
    expect(hangUp(state).state.phase).toBe("idle")
  })

  it("escolhe o formato que os dois conhecem", () => {
    expect(commonFormat("modern")).toBe("Opus")
    expect(commonFormat("classic")).toBe("G.711")
    expect(commonFormat("other")).toBeNull()
  })

  it("não toca quando falta um formato em comum", () => {
    const { state, steps } = dial(withFormats(START, "other"))
    expect(state).toMatchObject({ phase: "idle", failure: "format", missedFormat: true })
    expect(messages(steps)).not.toContain("ringing")
    // Every refusal is confirmed on both stretches.
    expect(messages(steps).filter((message) => message === "ack")).toHaveLength(2)
  })

  it("acha o Beto pelo mesmo nome depois que ele muda de lugar", () => {
    const first = hangUp(answer(dial(START).state).state).state
    const moved = move(first, "work")
    expect(moved.steps[0]).toMatchObject({ message: "register", values: { address: PHONE_PLACES.work.address } })
    expect(answer(dial(moved.state).state).state.answeredAt).toEqual(["home", "work"])
  })

  it("responde pelo Beto quando o telefone dele está desligado", () => {
    const off = move(START, null)
    expect(off.steps[0].message).toBe("unregister")
    const { state, steps } = dial(off.state)
    expect(state.failure).toBe("unavailable")
    expect(steps.some(({ from, to }) => from === "beto" || to === "beto")).toBe(false)
  })

  it("aceita a recusa e a desistência enquanto toca", () => {
    const { state } = dial(START)
    expect(refuse(state).state).toMatchObject({ phase: "idle", failure: "busy" })
    expect(messages(hangUp(state).steps)).toContain("canceled")
  })

  it("ignora o que não cabe no momento", () => {
    expect(answer(START).steps).toEqual([])
    const { state } = dial(START)
    expect(dial(state).steps).toEqual([])
    expect(move(state, "work").state).toBe(state)
  })
})
