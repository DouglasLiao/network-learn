import { describe, expect, it } from "vitest"

import { SEAL_BYTES, SENTENCES } from "@/constants/voice"

import { loudnessAt, mask, sentenceOf, tap } from "./wiretap"

const spreadOf = (values: ArrayLike<number>) => Math.max(...Array.from(values)) - Math.min(...Array.from(values))

describe("escuta de uma ligação", () => {
  it("sem cifra, o som passa como saiu: silêncio é silêncio", () => {
    const packets = tap({ cipher: "plain", coding: "fixed", call: 0 })
    const sentence = sentenceOf(0)
    for (const [i, { sound }] of packets.entries()) {
      if (loudnessAt(sentence, i) === 0) expect(spreadOf(sound)).toBe(0)
      if (loudnessAt(sentence, i) > 0.5) expect(spreadOf(sound)).toBeGreaterThan(60)
    }
  })

  it("com SRTP, nem o silêncio aparece, mas número e hora continuam à vista", () => {
    const plain = tap({ cipher: "plain", coding: "fixed", call: 0 })
    const sealed = tap({ cipher: "sealed", coding: "fixed", call: 0 })
    expect(sealed.every(({ sound }) => spreadOf(sound) > 60)).toBe(true)
    expect(sealed.map(({ number, timestamp }) => [number, timestamp])).toEqual(
      plain.map(({ number, timestamp }) => [number, timestamp]),
    )
    expect(new Set(sealed.map(({ sound }) => sound.join())).size).toBe(sealed.length)
  })

  it("quem tem a chave desfaz a cifra com a mesma conta", () => {
    const stream = Uint8Array.of(7, 200, 31)
    expect(mask(mask(Uint8Array.of(1, 2, 3), stream), stream)).toEqual(Uint8Array.of(1, 2, 3))
  })

  it("o selo aumenta o pacote, e a cifra não muda o resto do tamanho", () => {
    for (const coding of ["fixed", "variable"] as const) {
      const plain = tap({ cipher: "plain", coding, call: 1 })
      const sealed = tap({ cipher: "sealed", coding, call: 1 })
      expect(sealed.map(({ size }) => size - SEAL_BYTES)).toEqual(plain.map(({ size }) => size))
    }
  })

  it("só a taxa variável entrega o ritmo da fala", () => {
    const sizes = (coding: "fixed" | "variable") =>
      [0, 1, 2, 3, 4].map((call) => tap({ cipher: "sealed", coding, call }).map(({ size }) => size).join())
    expect(new Set(sizes("fixed")).size).toBe(1)
    const variable = sizes("variable")
    for (const [i, one] of variable.entries()) {
      for (const [j, other] of variable.entries()) expect(one === other).toBe(sentenceOf(i) === sentenceOf(j))
    }
  })

  it("cada ligação traz outra frase, e todas aparecem", () => {
    const calls = Array.from({ length: 12 }, (_, i) => sentenceOf(i))
    for (const [i, sentence] of calls.entries()) if (i > 0) expect(sentence).not.toBe(calls[i - 1])
    expect(new Set(calls).size).toBe(SENTENCES.length)
  })
})
