import { describe, expect, it } from "vitest"

import { BUFFER_LIMIT, LEVELS, PART_COUNT, PART_TIME, SKIP_TIME, VIDEO_TIME } from "@/constants/video"

import { chooseLevel, Player, type Quality } from "./player"

const start = (network: number, quality: Quality = "auto") => {
  const player = new Player()
  player.network = network
  player.quality = quality
  return player
}

describe("tocador de vídeo em partes", () => {
  it("escolhe a melhor qualidade que cabe, com mais cuidado quando há pouco guardado", () => {
    expect(chooseLevel(null, 0)).toBe(0)
    expect(chooseLevel(7, 20)).toBe(2)
    expect(chooseLevel(7, 5)).toBe(1)
    expect(chooseLevel(0.2, 20)).toBe(0)
    expect(chooseLevel(100, 20)).toBe(LEVELS.length - 1)
  })

  it("vai do começo ao fim sem travar numa rede estável", () => {
    const player = start(7)
    player.advance(VIDEO_TIME * 2)
    expect(player).toMatchObject({ phase: "ended", stalls: 0, position: VIDEO_TIME, discarded: 0, onlyAuto: true })
    expect(player.parts.every(({ state }) => state === "watched")).toBe(true)
    // Begins low, because it knows nothing yet, and settles at 1080p.
    expect(player.parts[0].level).toBe(0)
    expect(player.parts.at(-1)?.level).toBe(2)
  })

  it("nunca guarda mais que o limite", () => {
    const player = start(25)
    player.advance(VIDEO_TIME * 2)
    expect(Math.max(...player.history.map(({ stored }) => stored))).toBeLessThanOrEqual(BUFFER_LIMIT)
  })

  it("trava quando a qualidade fixa pede mais do que a rede dá", () => {
    const player = start(2, 2)
    player.advance(60)
    expect(player.stalls).toBeGreaterThan(1)
    expect(player.stalledTime).toBeGreaterThan(20)
    expect(player.onlyAuto).toBe(false)
  })

  it("no automático, atravessa uma queda da rede e volta à boa qualidade", () => {
    const player = start(7)
    player.advance(50)
    player.network = 2
    player.advance(40)
    expect(player.recovered).toBe(false)
    player.network = 7
    player.advance(VIDEO_TIME)
    expect(player).toMatchObject({ phase: "ended", stalls: 0, recovered: true })
  })

  it("nem a escolha automática salva uma rede mais lenta que a pior qualidade", () => {
    const player = start(0.6)
    player.advance(80)
    expect(player.stalls).toBeGreaterThan(0)
  })

  it("desiste de uma parte pesada que chegaria tarde", () => {
    const player = start(25)
    while (player.request?.level !== 3 || player.stored > 20) {
      player.advance(0.05)
      if (player.time > 20) break
    }
    player.network = 0.6
    player.advance(VIDEO_TIME)
    expect(player.abandoned).toBeGreaterThan(0)
  })

  it("pular joga fora o que estava guardado e recomeça de onde parou", () => {
    const player = start(7)
    player.advance(40)
    const { stored, position } = player
    expect(stored).toBeGreaterThan(20)
    player.skip()
    expect(player.discarded).toBeCloseTo(stored)
    expect(player.phase).toBe("starting")
    expect(player.position).toBe(Math.floor((position + SKIP_TIME) / PART_TIME) * PART_TIME)
    expect(player.parts.some(({ state }) => state === "discarded")).toBe(true)
    player.advance(VIDEO_TIME)
    expect(player.phase).toBe("ended")
    // The part on the screen when the reader left counts as watched.
    expect(player.parts.filter(({ state }) => state === "watched").length).toBeLessThan(PART_COUNT)
  })

  it("não pula para depois do fim", () => {
    const player = start(7)
    player.advance(VIDEO_TIME - SKIP_TIME + 10)
    expect(player.canSkip).toBe(false)
    const { position } = player
    player.skip()
    expect(player.position).toBe(position)
  })
})
