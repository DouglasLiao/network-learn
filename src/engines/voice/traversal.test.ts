import { describe, expect, it } from "vitest"

import { FIRST_DOOR, INSIDE, OUTSIDE, type CalleeNetwork, type Offer, type Talker } from "@/constants/voice"

import { arrange, call, isOpen, speak, START, type PathState } from "./traversal"

const setUp = (network: CalleeNetwork, offer: Offer) => call(arrange(START, { network, offer })).state
const talk = (state: PathState, ...turns: Talker[]) => turns.reduce((before, who) => speak(before, who).state, state)

describe("caminho da voz por trás de um NAT", () => {
  it("com o endereço de dentro de casa, a voz só chega a quem tem IP público", () => {
    expect(talk(setUp("common", "own"), "ana", "beto", "ana", "beto").reached).toEqual({ ana: false, beto: false })
    // The classic call with sound on one side only.
    expect(talk(setUp("public", "own"), "ana", "beto", "ana", "beto").reached).toEqual({ ana: true, beto: false })
  })

  it("com STUN, o primeiro pacote é barrado, mas abre a porta para a resposta", () => {
    const first = speak(setUp("common", "stun"), "ana")
    expect(first.steps.at(-1)).toMatchObject({ from: "routerB", to: "routerB", tone: "blocked", message: "blocked", note: "strangerToBeto" })
    expect(isOpen(first.state, "ana")).toBe(true)
    expect(isOpen(first.state, "beto")).toBe(false)
    const second = talk(first.state, "beto")
    expect(second.reached).toEqual({ ana: false, beto: true })
    expect(talk(second, "ana").reached).toEqual({ ana: true, beto: true })
  })

  it("cada passo diz de onde sai e para onde vai", () => {
    const asked = call(arrange(START, { offer: "own" })).steps
    expect(asked.map(({ message, values }) => [message, values.target])).toEqual([
      ["invite", INSIDE.ana],
      ["answer", INSIDE.beto],
    ])
    const door = (who: Talker) => `${OUTSIDE[who]}:${FIRST_DOOR[who]}`
    const { steps } = speak(setUp("common", "stun"), "ana")
    expect(steps[0]).toMatchObject({ message: "voiceTo", note: "leavesOpen", values: { target: door("beto") } })
    expect(steps[1]).toMatchObject({ message: "leavesFrom", values: { source: door("ana"), target: door("beto") } })
  })

  it("sem ninguém falar do outro lado, insistir não abre nada", () => {
    expect(talk(setUp("common", "stun"), "ana", "ana", "ana").reached).toEqual({ ana: false, beto: false })
  })

  it("quem tem IP público também é barrado até o outro falar", () => {
    expect(talk(setUp("public", "stun"), "beto").reached.beto).toBe(false)
    expect(talk(setUp("public", "stun"), "ana", "beto").reached).toEqual({ ana: true, beto: true })
  })

  it("o NAT exigente troca de porta a cada destino, e o endereço visto pelo STUN não serve", () => {
    const ready = setUp("strict", "stun")
    expect(ready.told?.beto).toBe(`${OUTSIDE.beto}:${FIRST_DOOR.beto}`)
    const state = talk(ready, "ana", "beto", "ana", "beto")
    expect(state.reached).toEqual({ ana: false, beto: false })
    expect(state.stunFailed).toBe(true)
    expect(new Set(state.doors.beto.map(({ outside }) => outside)).size).toBe(2)
    // An ordinary one keeps the same door for everybody.
    expect(talk(setUp("common", "stun"), "ana", "beto").doors.beto).toHaveLength(1)
  })

  it("um NAT comum não conta como falha do STUN", () => {
    expect(talk(setUp("common", "stun"), "ana", "beto").stunFailed).toBe(false)
    expect(talk(setUp("strict", "stun"), "ana").stunFailed).toBe(false)
  })

  it("o repasse funciona em qualquer rede, em qualquer ordem", () => {
    for (const network of ["common", "strict", "public"] as const) {
      expect(talk(setUp(network, "relay"), "beto", "ana").reached).toEqual({ ana: true, beto: true })
    }
  })

  it("não há voz antes da ligação, e a segunda ligação não repete a primeira", () => {
    expect(speak(START, "ana")).toEqual({ state: START, steps: [] })
    const ready = setUp("common", "stun")
    expect(call(ready)).toEqual({ state: ready, steps: [] })
  })

  it("mudar a rede recomeça, sem esquecer que o STUN falhou", () => {
    const failed = talk(setUp("strict", "stun"), "ana", "beto")
    expect(arrange(failed, { offer: "relay" })).toEqual({ ...START, network: "strict", offer: "relay", stunFailed: true })
  })
})
