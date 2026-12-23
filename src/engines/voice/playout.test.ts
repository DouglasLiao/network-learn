import { describe, expect, it } from "vitest"

import { PACKET_COUNT, RESEND_DELAY, VOICE_START } from "@/constants/voice"

import { endOf, simulate, summarize, type VoiceSettings } from "./playout"

const calm: VoiceSettings = { mode: "plain", jitter: 0, loss: 0, wait: 0 }
const run = (settings: Partial<VoiceSettings>) => {
  const all = { ...calm, ...settings }
  const packets = simulate(all)
  return { packets, ...summarize(packets, all) }
}

describe("voz em tempo real", () => {
  it("toca tudo numa rede perfeita, sem espera", () => {
    expect(run({})).toMatchObject({ heard: 100, delay: 80, rating: "good" })
  })

  it("com variação, a espera troca cortes por atraso", () => {
    const heard = [0, 20, 40, 60].map((wait) => run({ jitter: 60, wait }).heard)
    expect(heard).toEqual([...heard].sort((a, b) => a - b))
    expect(heard[0]).toBeLessThan(20)
    expect(heard[3]).toBe(100)
    expect(run({ jitter: 60, wait: 60 }).rating).toBe("good")
    expect(run({ jitter: 60, wait: 300 }).rating).toBe("bearable")
  })

  it("a perda não atrasa os outros pacotes", () => {
    const clean = run({ jitter: 40, wait: 40 }).packets
    const lossy = run({ jitter: 40, wait: 40, loss: 10 })
    expect(lossy.count("late")).toBe(0)
    expect(lossy.count("lost")).toBeGreaterThan(3)
    for (const { index, dropped, ready } of lossy.packets) if (!dropped) expect(ready).toBe(clean[index].ready)
  })

  it("a cópia salva quem se perdeu sozinho", () => {
    const { packets, heard, count } = run({ mode: "copy", loss: 10, wait: 20 })
    expect(count("recovered")).toBeGreaterThan(3)
    expect(heard).toBeGreaterThanOrEqual(97)
    for (const { index, fate } of packets) if (fate === "lost") expect(packets[index + 1]?.dropped ?? true).toBe(true)
    // The copy comes one packet later, so it needs that much of a wait.
    expect(run({ mode: "copy", loss: 10, wait: 10 }).count("recovered")).toBe(0)
  })

  it("no modo do TCP nada se perde, mas uma falta prende os seguintes", () => {
    const { packets, count, heard } = run({ mode: "resend", loss: 5, wait: 40 })
    expect(count("lost")).toBe(0)
    expect(heard).toBeLessThan(90)
    const first = packets.findIndex(({ dropped }) => dropped)
    expect(packets[first + 1]).toMatchObject({ dropped: false, fate: "late" })
    expect(run({ mode: "resend", loss: 5, wait: RESEND_DELAY }).heard).toBe(100)
  })

  it("aumentar a perda só acrescenta pacotes perdidos", () => {
    const lost = (loss: number) => run({ loss }).packets.flatMap(({ dropped, index }) => (dropped ? index : []))
    expect(lost(20)).toEqual(expect.arrayContaining(lost(5)))
  })

  it("o começo do simulador tem cortes, e dá para resolvê-los só com a espera", () => {
    expect(run(VOICE_START).rating).toBe("bad")
    expect(run({ ...VOICE_START, wait: 50 }).rating).toBe("good")
  })

  it("termina depois de tudo ter tido a sua vez", () => {
    const { packets } = run({ mode: "resend", loss: 20, jitter: 100 })
    expect(packets).toHaveLength(PACKET_COUNT)
    expect(packets.every(({ plays, ready }) => endOf(packets) > Math.max(plays, ready ?? 0))).toBe(true)
  })
})
