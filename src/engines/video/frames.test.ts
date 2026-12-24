import { describe, expect, it } from "vitest"

import { DAMAGE_GOAL, FRAME_COUNT, GROUP_SIZES, JUMP_GOAL } from "@/constants/video"

import { buildClip, damageOf, decodingOrder, FrameClock, rateOf, type Frame } from "./frames"

const kindsOf = (clip: readonly Frame[]) => clip.map(({ kind }) => kind).join("")
/** Frames to decode in order to show a single one, itself included. */
const pathTo = (clip: readonly Frame[], index: number): Set<number> =>
  new Set([index, ...clip[index].needs.flatMap((need) => [...pathTo(clip, need)])])

describe("quadros I, P e B", () => {
  it("monta os grupos, com ou sem quadros B", () => {
    expect(kindsOf(buildClip({ group: 12, withB: true }))).toBe("IBBPBBPBBPBP".repeat(2))
    expect(kindsOf(buildClip({ group: 6, withB: false }))).toBe("IPPPPP".repeat(4))
  })

  it("P depende do I ou P anterior, e B dos dois lados, nunca de outro B", () => {
    const clip = buildClip({ group: 12, withB: true })
    expect(clip[3].needs).toEqual([0])
    expect(clip[4].needs).toEqual([3, 6])
    expect(clip.flatMap(({ needs }) => needs).some((need) => clip[need].kind === "B")).toBe(false)
  })

  it("nenhum quadro depende de outro grupo", () => {
    for (const group of GROUP_SIZES) {
      for (const withB of [true, false]) {
        const sameGroup = ({ index, needs }: Frame) => needs.every((need) => Math.floor(need / group) === Math.floor(index / group))
        expect(buildClip({ group, withB }).every(sameGroup)).toBe(true)
      }
    }
  })

  it("a ordem de decodificar difere da de mostrar só quando há quadros B", () => {
    const order = decodingOrder(buildClip({ group: 12, withB: true }))
    expect(order.slice(0, 7)).toEqual([0, 3, 1, 2, 6, 4, 5])
    expect([...order].sort((a, b) => a - b)).toEqual(Array.from({ length: FRAME_COUNT }, (_, i) => i))
    expect(decodingOrder(buildClip({ group: 12, withB: false }))).toEqual(Array.from({ length: FRAME_COUNT }, (_, i) => i))
  })

  it("um I perdido estraga o grupo, um P o que vem depois, e um B só a si mesmo", () => {
    const clip = buildClip({ group: 12, withB: true })
    expect(damageOf(clip, 0).size).toBe(DAMAGE_GOAL)
    expect(damageOf(clip, 12).size).toBe(DAMAGE_GOAL)
    expect([...damageOf(clip, 9)].sort((a, b) => a - b)).toEqual([7, 8, 9, 10, 11])
    expect(damageOf(clip, 4).size).toBe(1)
  })

  it("com grupos de 6, nenhum quadro estraga imagens bastantes para a missão", () => {
    const clip = buildClip({ group: 6, withB: true })
    expect(Math.max(...clip.map(({ index }) => damageOf(clip, index).size))).toBeLessThan(DAMAGE_GOAL)
  })

  it("pular para o meio custa mais num grupo longo", () => {
    const cost = (group: 6 | 12 | 24) => pathTo(buildClip({ group, withB: true }), JUMP_GOAL.frame - 1).size
    expect(cost(6)).toBeLessThan(JUMP_GOAL.decoded)
    expect(cost(12)).toBe(JUMP_GOAL.decoded)
    expect(cost(24)).toBeGreaterThan(JUMP_GOAL.decoded)
  })

  it("grupos longos e quadros B gastam menos bytes", () => {
    const [short, middle, long] = GROUP_SIZES.map((group) => rateOf(buildClip({ group, withB: true })))
    expect(short).toBeGreaterThan(middle)
    expect(middle).toBeGreaterThan(long)
    expect(rateOf(buildClip({ group: 12, withB: false }))).toBeGreaterThan(middle)
  })

  it("passa o trecho em câmera lenta até o último quadro", () => {
    const clock = new FrameClock()
    expect(clock).toMatchObject({ frame: 0, finished: false })
    clock.advance(100)
    expect(clock).toMatchObject({ frame: FRAME_COUNT - 1, finished: true })
  })
})
