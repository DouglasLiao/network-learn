import { describe, expect, it } from "vitest"

import { ADDRESSES, LINK_LIMIT } from "@/constants/vpn"

import { LARGEST_INSIDE, sealedSize, send, START, usesTunnel, withSettings, type TunnelSettings } from "./tunnel"

const run = (settings: Partial<TunnelSettings>, state = START) => send(withSettings(state, settings))

describe("túnel de uma VPN", () => {
  it("sem VPN, o endereço privado não chega a lugar nenhum", () => {
    const { state, steps } = run({ route: "off", target: "internal" })
    expect(state).toMatchObject({ result: "private", reachedInternal: false, seen: { target: null } })
    expect(steps.at(-1)).toMatchObject({ id: "noRoute", from: "isp", tone: "lost" })
    expect(steps.every(({ outer }) => outer === null)).toBe(true)
  })

  it("pelo túnel, só o gateway aparece por fora, e o servidor vê o pacote original", () => {
    const { state, steps } = run({ route: "company", target: "internal" })
    expect(state).toMatchObject({ result: "delivered", reachedInternal: true, seen: { cafe: ADDRESSES.gateway } })
    const sealed = steps.filter(({ tone }) => tone === "sealed")
    expect(sealed.map(({ from, to }) => [from, to])).toEqual([["you", "cafe"], ["cafe", "isp"], ["isp", "gateway"]])
    expect(sealed.every(({ outer }) => outer?.to === ADDRESSES.gateway)).toBe(true)
    expect(new Set(steps.map(({ inner }) => inner.to))).toEqual(new Set([ADDRESSES.internal]))
    expect(steps.at(-1)).toMatchObject({ outer: null, inner: { from: ADDRESSES.tunnel }, bytes: 1400 })
  })

  it("cada passo começa onde o anterior terminou", () => {
    for (const route of ["off", "company", "all"] as const) {
      for (const target of ["internal", "site"] as const) {
        const { steps } = run({ route, target })
        steps.slice(1).forEach(({ from }, i) => expect(from).toBe(steps[i].to))
        expect(steps[0].from).toBe("you")
      }
    }
  })

  it("o site vê o café quando vai direto, e a empresa quando tudo passa pelo túnel", () => {
    expect(run({ route: "company", target: "site" }).state.seen).toEqual({ cafe: ADDRESSES.site, target: ADDRESSES.cafe })
    expect(run({ route: "all", target: "site" }).state.seen).toEqual({ cafe: ADDRESSES.gateway, target: ADDRESSES.gateway })
    expect(usesTunnel({ route: "company", target: "site", size: 600 })).toBe(false)
  })

  it("anota os dois destinos alcançados com só a empresa no túnel", () => {
    const first = run({ route: "company", target: "internal" }).state
    expect(run({ route: "company", target: "site" }, first).state.split).toEqual(["internal", "site"])
    expect(run({ route: "all", target: "site" }, first).state.split).toEqual(["internal"])
  })

  it("o embrulho custa de 62 a 65 bytes", () => {
    expect(sealedSize(1400)).toBe(1464)
    expect(sealedSize(1500)).toBe(1564)
    for (let size = 600; size < 700; size++) {
      expect(sealedSize(size) - size).toBeGreaterThanOrEqual(62)
      expect(sealedSize(size) - size).toBeLessThanOrEqual(65)
    }
  })

  it("um pacote cheio não cabe no túnel, mas cabe fora dele", () => {
    expect(LARGEST_INSIDE).toBe(1438)
    expect(sealedSize(LARGEST_INSIDE)).toBeLessThanOrEqual(LINK_LIMIT)
    const { state } = run({ route: "all", target: "site", size: 1500 })
    expect(state).toMatchObject({ result: "size", tooBig: true, fitted: false })
    expect(run({ size: 1400 }, state).state).toMatchObject({ result: "delivered", fitted: true })
    expect(run({ route: "off", target: "site", size: 1500 }).state.result).toBe("delivered")
  })
})
