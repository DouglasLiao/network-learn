import { describe, expect, it } from "vitest"

import { BURST, PROTECTIONS, REPLAY_WINDOW } from "@/constants/vpn"

import { check, highestOf, release, replay, send, sendBurst, withProtection } from "./gateway"

describe("gateway sob ataque", () => {
  it("entrega o que ninguém tocou, com qualquer proteção", () => {
    for (const id of PROTECTIONS) {
      const { state } = send(withProtection(id), "watch")
      expect(state).toMatchObject({ delivered: 1, fooled: 0, refused: 0, next: 2 })
    }
  })

  it("só com túnel, a alteração e a repetição enganam o servidor", () => {
    const altered = send(withProtection("none"), "alter")
    expect(altered.state.fooled).toBe(1)
    expect(altered.steps.at(-1)).toMatchObject({ id: "obeyed", to: "internal", packet: { altered: true } })
    expect(replay(send(withProtection("none"), "watch").state).state).toMatchObject({ delivered: 2, fooled: 1 })
  })

  it("AH e ESP recusam alteração e repetição", () => {
    for (const id of ["ah", "esp"] as const) {
      const altered = send(withProtection(id), "alter").state
      expect(altered).toMatchObject({ refusal: "altered", delivered: 0 })
      // The number of a refused packet stays free for the true one.
      expect(altered.accepted).toEqual([])
      expect(replay(send(withProtection(id), "watch").state).state).toMatchObject({ refusal: "repeated", delivered: 1 })
    }
  })

  it("a cópia do pacote bom entra se só a versão mexida foi recusada, e não engana ninguém", () => {
    const altered = send(withProtection("ah"), "alter").state
    expect(replay(altered).state).toMatchObject({ refusal: null, delivered: 1, fooled: 0 })
  })

  it("só o ESP esconde o conteúdo de Eva", () => {
    expect(PROTECTIONS.map((id) => send(withProtection(id), "watch").steps[0].tone)).toEqual(["readable", "readable", "sealed"])
  })

  it("um pacote retido ainda entra se voltar dentro da janela", () => {
    const held = send(withProtection("esp"), "hold").state
    expect(held).toMatchObject({ delivered: 0, held: { number: 1 } })
    const later = send(held, "watch").state
    expect(release(later).state).toMatchObject({ refusal: null, delivered: 2, held: null, fooled: 0 })
  })

  it("fora da janela, até um pacote bom é recusado", () => {
    const later = sendBurst(send(withProtection("esp"), "hold").state).state
    expect(highestOf(later)).toBe(BURST + 1)
    expect(release(later).state).toMatchObject({ refusal: "late", refusals: ["late"], held: null })
  })

  it("a janela inclui exatamente os últimos números", () => {
    const state = { ...withProtection("ah"), accepted: [20] }
    const packet = { altered: false }
    expect(check(state, { ...packet, number: 20 - REPLAY_WINDOW })).toBe("late")
    expect(check(state, { ...packet, number: 21 - REPLAY_WINDOW })).toBeNull()
    expect(check(state, { ...packet, number: 20 })).toBe("repeated")
  })

  it("Eva não repete o que ainda está segurando, nem segura dois", () => {
    const held = send(withProtection("esp"), "hold").state
    expect(replay(held).steps).toEqual([])
    expect(send(held, "hold").state).toMatchObject({ held: { number: 1 }, delivered: 1 })
    expect(release(withProtection("esp")).steps).toEqual([])
  })
})
