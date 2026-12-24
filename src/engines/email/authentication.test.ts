import { describe, expect, it } from "vitest"

import { HOME_DOMAIN, LOOKALIKE_DOMAIN } from "@/constants/email"

import { authenticate, configure, letterOf, send, START, type IdentitySettings } from "./authentication"

const eva: IdentitySettings = { ...START.settings, policy: "reject" }
const ana: IdentitySettings = { ...eva, sender: "ana" }
const report = (settings: IdentitySettings) => authenticate(letterOf(settings), settings.policy)

describe("mensagem honesta", () => {
  it("direta, passa nas duas provas", () => {
    expect(report(ana)).toMatchObject({ spf: { result: "pass" }, dkim: { result: "pass" }, passed: true, verdict: "inbox" })
  })

  it("encaminhada, falha no SPF e se salva pelo DKIM", () => {
    expect(report({ ...ana, forwarded: true })).toMatchObject({ spf: { result: "fail" }, dkim: { result: "pass" }, verdict: "inbox" })
  })

  it("com o texto mudado, falha no DKIM e se salva pelo SPF", () => {
    expect(report({ ...ana, footer: true })).toMatchObject({ spf: { result: "pass" }, dkim: { result: "fail" }, verdict: "inbox" })
  })

  it("encaminhada e mudada, perde as duas e sofre a política", () => {
    const both = { ...ana, forwarded: true, footer: true }
    expect(report(both)).toMatchObject({ passed: false, verdict: "rejected" })
    expect(report({ ...both, policy: "quarantine" }).verdict).toBe("spam")
    expect(report({ ...both, policy: "none" }).verdict).toBe("inbox")
  })

  it("não depende do que Eva escreveria", () => {
    expect(letterOf({ ...ana, author: LOOKALIKE_DOMAIN, envelope: LOOKALIKE_DOMAIN })).toEqual(letterOf(ana))
  })
})

describe("remetente forjado", () => {
  it("com o envelope da vítima, falha no SPF", () => {
    expect(report(eva)).toMatchObject({ spf: { result: "fail" }, dkim: { result: "none" }, verdict: "rejected" })
  })

  it("com o envelope e a assinatura dela, passa nas provas, mas não pelo domínio que aparece", () => {
    const own = report({ ...eva, envelope: LOOKALIKE_DOMAIN, signature: LOOKALIKE_DOMAIN })
    expect(own.spf).toMatchObject({ result: "pass", aligned: false })
    expect(own.dkim).toMatchObject({ result: "pass", aligned: false })
    expect(own).toMatchObject({ passed: false, verdict: "rejected" })
  })

  it("não consegue assinar pela vítima", () => {
    expect(report({ ...eva, signature: HOME_DOMAIN }).dkim).toMatchObject({ result: "fail", aligned: true })
  })

  it("nenhuma combinação passa com o domínio da vítima", () => {
    for (const envelope of [HOME_DOMAIN, LOOKALIKE_DOMAIN] as const) {
      for (const signature of [null, HOME_DOMAIN, LOOKALIKE_DOMAIN] as const) {
        expect(report({ ...eva, envelope, signature }).passed).toBe(false)
      }
    }
  })

  it("um domínio parecido passa, porque é mesmo dela", () => {
    expect(report({ ...eva, author: LOOKALIKE_DOMAIN, envelope: LOOKALIKE_DOMAIN })).toMatchObject({ passed: true, verdict: "inbox" })
  })
})

describe("envio", () => {
  it("consulta o DNS só pelo que a carta traz", () => {
    const { steps } = send(START)
    expect(steps).toContainEqual(expect.objectContaining({ line: "askSpf", values: { domain: HOME_DOMAIN } }))
    expect(steps.map(({ line }) => line)).not.toContain("askKey")
  })

  it("devolve a recusa a quem bateu à porta", () => {
    const { steps, state } = send(configure(START, { sender: "ana", forwarded: true, footer: true, policy: "reject" }))
    expect(steps.at(-1)).toMatchObject({ to: "forwarder", line: "rejected" })
    expect(state.tally).toEqual({ inbox: 0, spam: 0, rejected: 1 })
  })

  it("mudar algo apaga o laudo anterior", () => {
    expect(configure(send(START).state, { policy: "reject" }).report).toBeNull()
  })
})
