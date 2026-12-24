import { describe, expect, it } from "vitest"

import { FILM_SIZES, FILMS, PADDINGS, SIZE_COUNT, SIZE_PERIOD } from "@/constants/video"

import { firstMismatch, padded, paddingCost, secretFilm, SizeClock, suspectsOf } from "./sizes"

const ROUNDS = Array.from({ length: 40 }, (_, round) => round)
/** Parts needed until a single film is left, or null when it never happens. */
const partsNeeded = (sizes: readonly number[], block: (typeof PADDINGS)[number]["block"]) =>
  sizes.map((_, i) => i + 1).find((count) => suspectsOf(sizes.slice(0, count), block).length === 1) ?? null

describe("filme reconhecido pelos tamanhos", () => {
  it("o catálogo tem o mesmo número de partes em todos os filmes, e nenhuma passa do maior bloco", () => {
    for (const sizes of Object.values(FILM_SIZES)) {
      expect(sizes).toHaveLength(SIZE_COUNT)
      expect(Math.max(...sizes)).toBeLessThanOrEqual(4000)
    }
  })

  it("enche até o próximo múltiplo do bloco", () => {
    expect(padded(1200, 0)).toBe(1200)
    expect(padded(1200, 500)).toBe(1500)
    expect(padded(2000, 1000)).toBe(2000)
  })

  it("o filme certo nunca é descartado, com qualquer enchimento", () => {
    for (const { block } of PADDINGS) {
      for (const round of ROUNDS) {
        const { film, sizes } = secretFilm(round, block)
        expect(firstMismatch(sizes, film, block)).toBe(-1)
      }
    }
  })

  it("a vinheta não diz nada, e a parte seguinte entrega o filme", () => {
    for (const round of ROUNDS) {
      const { sizes } = secretFilm(round, 0)
      expect(suspectsOf(sizes.slice(0, 3), 0)).toHaveLength(FILMS.length)
      expect(partsNeeded(sizes, 0)).toBe(4)
    }
  })

  it("encher um pouco só atrasa, e só tamanhos iguais escondem", () => {
    for (const round of ROUNDS) {
      const { sizes } = secretFilm(round, 1000)
      expect(partsNeeded(sizes, 1000)).toBeGreaterThanOrEqual(4)
      expect(partsNeeded(secretFilm(round, 2000).sizes, 2000)).not.toBeNull()
      expect(suspectsOf(secretFilm(round, 4000).sizes, 4000)).toHaveLength(FILMS.length)
    }
    const alike = ROUNDS.map((round) => secretFilm(round, 1000)).find(({ film }) => film === "farol")
    expect(alike && partsNeeded(alike.sizes, 1000)).toBe(11)
  })

  it("quanto maior o bloco, mais caro", () => {
    const costs = PADDINGS.map(({ block }) => paddingCost(block))
    expect(costs[0]).toBe(0)
    expect(costs).toEqual([...costs].sort((a, b) => a - b))
    expect(costs[4]).toBeGreaterThan(60)
  })

  it("sorteia todos os filmes, e sempre os mesmos", () => {
    expect(new Set(ROUNDS.map((round) => secretFilm(round, 0).film)).size).toBe(FILMS.length)
    expect(secretFilm(3, 0)).toEqual(secretFilm(3, 0))
  })

  it("conta uma parte quando ela passa pelo meio do caminho", () => {
    const clock = new SizeClock()
    expect(clock.seen).toBe(0)
    clock.advance(SIZE_PERIOD * 0.6)
    expect(clock.seen).toBe(1)
    clock.advance(SIZE_PERIOD * SIZE_COUNT)
    expect(clock).toMatchObject({ seen: SIZE_COUNT, finished: true })
  })
})
