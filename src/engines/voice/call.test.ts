import { describe, expect, it } from "vitest"

import { answer, commonFormat, dial, hangUp, move, refuse, START, withFormats } from "./call"

const texts = (steps: readonly { text: string }[]) => steps.map(({ text }) => text)

describe("ligação por SIP", () => {
  it("toca, é atendida e segue direto entre os telefones", () => {
    const ringing = dial(START)
    expect(ringing.state.phase).toBe("ringing")
    expect(texts(ringing.steps)).toEqual([
      "INVITE sip:beto@voz.example",
      "100 Trying",
      "INVITE sip:beto@voz.example",
      "180 Ringing",
      "180 Ringing",
    ])

    const { state, steps } = answer(ringing.state)
    expect(state).toMatchObject({ phase: "talking", codec: "Opus", answeredAt: ["home"] })
    expect(steps.at(-1)).toMatchObject({ from: "ana", to: "beto", text: "ACK" })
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
    expect(texts(steps)).not.toContain("180 Ringing")
    // Every refusal is confirmed on both stretches.
    expect(texts(steps).filter((text) => text === "ACK")).toHaveLength(2)
  })

  it("acha o Beto pelo mesmo nome depois que ele muda de lugar", () => {
    const first = hangUp(answer(dial(START).state).state).state
    const moved = move(first, "work")
    expect(moved.steps[0].text).toBe("REGISTER")
    expect(answer(dial(moved.state).state).state.answeredAt).toEqual(["home", "work"])
  })

  it("responde pelo Beto quando o telefone dele está desligado", () => {
    const { state, steps } = dial(move(START, null).state)
    expect(state.failure).toBe("unavailable")
    expect(steps.some(({ from, to }) => from === "beto" || to === "beto")).toBe(false)
  })

  it("aceita a recusa e a desistência enquanto toca", () => {
    const { state } = dial(START)
    expect(refuse(state).state).toMatchObject({ phase: "idle", failure: "busy" })
    expect(texts(hangUp(state).steps)).toContain("487 Cancelado")
  })

  it("ignora o que não cabe no momento", () => {
    expect(answer(START).steps).toEqual([])
    const { state } = dial(START)
    expect(dial(state).steps).toEqual([])
    expect(move(state, "work").state).toBe(state)
  })
})
