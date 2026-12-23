import { describe, expect, it } from "vitest"

import { FETCH_RATE, FETCH_START, FETCH_TIME, LINK_RATE } from "@/constants/video"

import { fetchVideo, phaseAt, type FetchSettings } from "./fetching"

const run = (settings: Partial<FetchSettings>) => fetchVideo({ ...FETCH_START, ...settings })
const megabits = ({ phases }: ReturnType<typeof run>) =>
  phases.reduce((sum, { rate, start, end }) => sum + rate * (end - start), 0)

describe("conexões que buscam o vídeo", () => {
  it("entrega o vídeo inteiro em qualquer modo", () => {
    for (const mode of ["fresh", "reused", "together"] as const) {
      for (const distance of ["near", "far"] as const) {
        expect(megabits(run({ mode, distance })) / (FETCH_RATE * FETCH_TIME)).toBeCloseTo(1, 2)
      }
    }
  })

  it("as fases são seguidas, sem passar da taxa do enlace", () => {
    const { phases, total } = run({ distance: "far" })
    phases.forEach(({ start, end, rate }, i) => {
      expect(start).toBe(i === 0 ? 0 : phases[i - 1].end)
      expect(end).toBeGreaterThan(start)
      expect(rate).toBeLessThanOrEqual(LINK_RATE)
    })
    expect(phases.at(-1)?.end).toBe(total)
  })

  it("de longe, uma conexão por parte desperdiça mais da metade da rede", () => {
    expect(run({ mode: "fresh", distance: "far", part: 2 }).used).toBeLessThan(50)
    expect(run({}).used).toBeGreaterThan(50)
  })

  it("aproximar o servidor corta o tempo pela metade", () => {
    const far = run({ mode: "fresh", distance: "far", part: 2 })
    const near = run({ mode: "fresh", distance: "near", part: 2 })
    expect(near.total).toBeLessThanOrEqual(far.total / 2)
  })

  it("de longe, dá para usar 80% da rede com partes longas ou pedidos juntos", () => {
    expect(run({ mode: "reused", distance: "far", part: 10 }).used).toBeGreaterThan(80)
    expect(run({ mode: "together", distance: "far", part: 2 }).used).toBeGreaterThan(80)
    expect(run({ mode: "reused", distance: "far", part: 2 }).used).toBeLessThan(80)
  })

  it("reaproveitar a conexão nunca é pior que abrir outra", () => {
    for (const distance of ["near", "country", "far"] as const) {
      for (const part of [2, 4, 10] as const) {
        const [fresh, reused, together] = (["fresh", "reused", "together"] as const).map((mode) => run({ mode, distance, part }).total)
        expect(reused).toBeLessThan(fresh)
        expect(together).toBeLessThan(reused)
      }
    }
  })

  it("com pedidos juntos, o tamanho das partes não muda nada", () => {
    expect(run({ mode: "together", part: 2 }).total).toBe(run({ mode: "together", part: 10 }).total)
  })

  it("acha a fase de cada momento", () => {
    const fetching = run({})
    expect(phaseAt(fetching, 0)?.kind).toBe("open")
    expect(phaseAt(fetching, fetching.total)).toBeUndefined()
  })
})
