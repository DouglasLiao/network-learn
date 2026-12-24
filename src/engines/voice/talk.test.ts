import { describe, expect, it } from "vitest"

import {
  BASE_DELAY,
  FIRST_GUESS,
  HIDDEN_LIMIT,
  TALK_GOALS,
  TALK_SHAPE,
  TALK_START,
  WAIT_RANGE,
  WEATHERS,
} from "@/constants/voice"

import { createEstimate, endOfTalk, simulateTalk, type TalkSettings } from "./talk"

const run = (settings: Partial<TalkSettings>) => simulateTalk({ ...TALK_START, ...settings })
const fixedWaits = Array.from({ length: WAIT_RANGE.max / WAIT_RANGE.step + 1 }, (_, i) => i * WAIT_RANGE.step)

describe("espera que se ajusta sozinha", () => {
  it("as médias seguem as fórmulas do livro", () => {
    const estimate = createEstimate(0.1)
    estimate.add(170)
    const delay = 0.9 * FIRST_GUESS.delay + 0.1 * 170
    expect(estimate.waitFor(0)).toBeCloseTo(delay)
    expect(estimate.waitFor(4)).toBeCloseTo(delay + 4 * (0.9 * FIRST_GUESS.deviation + 0.1 * (170 - delay)))
  })

  it("a espera só muda entre uma frase e outra", () => {
    const { packets, waits } = run({ waitMode: "adaptive" })
    for (const { phrase, sent, plays } of packets) expect(plays - sent).toBeCloseTo(waits[phrase])
    expect(new Set(waits).size).toBeGreaterThan(1)
    expect(new Set(run({ wait: 70 }).waits)).toEqual(new Set([BASE_DELAY + 70]))
  })

  it("sobe com a tempestade e desce depois dela, com uma frase de atraso", () => {
    const { waits, packets } = run({ waitMode: "adaptive" })
    const { from, to } = WEATHERS[0]
    expect(waits[from + 1]).toBeGreaterThan(waits[from - 1] + 100)
    expect(waits.at(-1)).toBeLessThan(waits[to - 1] - 100)
    // The first sentence of the storm still uses the wait of the calm.
    expect(packets.filter(({ phrase, fate }) => phrase === from && fate === "late").length).toBeGreaterThan(TALK_SHAPE.packets / 2)
  })

  it("nenhuma espera fixa consegue fala e pressa ao mesmo tempo, e a adaptada consegue", () => {
    const reaches = ({ share, delay }: ReturnType<typeof run>) => share.heard >= TALK_GOALS.heard && delay <= TALK_GOALS.delay
    expect(fixedWaits.some((wait) => reaches(run({ wait })))).toBe(false)
    expect(fixedWaits.some((wait) => run({ wait }).share.heard >= TALK_GOALS.heard)).toBe(true)
    expect(reaches(run({ waitMode: "adaptive" }))).toBe(true)
  })

  it("com memória longa ela demora a reagir, e sem margem corta metade", () => {
    const [long, short] = [0.01, 0.3].map((memory) => run({ waitMode: "adaptive", memory }))
    expect(long.delay).toBeGreaterThan(short.delay)
    expect(long.share.heard).toBeLessThan(short.share.heard)
    expect(run({ waitMode: "adaptive", margin: 0 }).share.heard).toBeLessThan(65)
  })

  it("numa rede calma, a fixa bem escolhida empata", () => {
    const [fixed, adaptive] = [run({ weather: "calm", wait: 40 }), run({ weather: "calm", waitMode: "adaptive" })]
    expect(fixed.share.heard).toBe(100)
    expect(fixed.delay).toBeLessThanOrEqual(adaptive.delay)
  })

  it("o disfarce esconde faltas curtas, nunca longas", () => {
    const calm = { weather: "calm", wait: 60, conceal: true } as const
    const [spread, burst] = [run({ ...calm, loss: "spread" }), run({ ...calm, loss: "burst" })]
    expect(spread.share.hidden).toBeGreaterThan(3)
    expect(spread.share.lost).toBeLessThanOrEqual(TALK_GOALS.disguised)
    expect(burst.share.lost).toBeGreaterThanOrEqual(TALK_GOALS.exposed)
    let inRow = 0
    for (const { fate } of burst.packets) {
      inRow = fate === "hidden" ? inRow + 1 : 0
      expect(inRow).toBeLessThanOrEqual(HIDDEN_LIMIT)
    }
  })

  it("o disfarce não muda o que chegou, e as partes somam tudo", () => {
    for (const loss of ["none", "spread", "burst"] as const) {
      const [bare, covered] = [run({ loss }), run({ loss, conceal: true })]
      expect(bare.share.hidden).toBe(0)
      expect(covered.share.heard).toBe(bare.share.heard)
      const { heard, hidden, late, lost } = covered.share
      expect(heard + hidden + late + lost).toBeCloseTo(100)
    }
  })

  it("acaba depois de tudo ter tido a sua vez", () => {
    const talk = run({ waitMode: "adaptive", loss: "burst" })
    expect(talk.packets.every(({ plays, arrives }) => endOfTalk(talk) > Math.max(plays, arrives ?? 0))).toBe(true)
  })
})
