import { describe, expect, it } from "vitest"

import { DOWNLOAD, QUEUE_LIMITS, QUEUE_START } from "@/constants/voice"

import { endOfQueue, simulateQueue, summarizeQueue, timeToLeave, type QueueSettings } from "./queue"

const run = (settings: Partial<QueueSettings>) => {
  const packets = simulateQueue({ ...QUEUE_START, ...settings })
  return { packets, ...summarizeQueue(packets) }
}

describe("fila de saída de um roteador", () => {
  it("nunca interrompe um pacote nem deixa o enlace parado com gente na fila", () => {
    for (const discipline of ["single", "priority", "halves"] as const) {
      const { packets } = run({ discipline, rate: 1000, calls: 5 })
      const left = packets.flatMap(({ starts, ends, arrives, traffic }) =>
        starts === null || ends === null ? [] : { starts, ends, arrives, traffic },
      )
      left.sort((a, b) => a.starts - b.starts)
      for (const [i, { starts, ends, arrives, traffic }] of left.entries()) {
        expect(ends - starts).toBeCloseTo(timeToLeave(traffic, 1000))
        // It starts as soon as it is there and the one before it is gone.
        const free = i === 0 ? 0 : left[i - 1].ends
        expect(starts).toBeGreaterThanOrEqual(Math.max(arrives, free) - 1e-9)
        if (starts > free + 1e-9) expect(starts).toBeCloseTo(arrives)
      }
    }
  })

  it("na fila única, a voz só varia depois que o download começa", () => {
    const { mine, variation } = run({ rate: 1000 })
    for (const { arrives, starts } of mine) if (arrives < DOWNLOAD.from) expect(starts).toBe(arrives)
    expect(variation).toBeGreaterThan(QUEUE_LIMITS.variation)
    expect(run({ rate: 10_000 }).variation).toBeLessThan(QUEUE_LIMITS.variation)
  })

  it("encolher a fila única corta a espera e joga voz fora", () => {
    const [long, short] = [run({ rate: 1000, room: 50 }), run({ rate: 1000, room: 5 })]
    expect(short.wait).toBeLessThan(long.wait / 4)
    expect(long.lost).toBe(0)
    expect(short.lost).toBeGreaterThanOrEqual(QUEUE_LIMITS.lost)
  })

  it("mesmo com prioridade, a voz espera o pacote grande que já começou a sair", () => {
    const { wait, lost } = run({ discipline: "priority", rate: 512 })
    expect(lost).toBe(0)
    expect(wait).toBeGreaterThan(QUEUE_LIMITS.wait)
    expect(wait).toBeLessThanOrEqual(timeToLeave("download", 512))
    expect(run({ discipline: "priority", rate: 1000 }).wait).toBeLessThan(QUEUE_LIMITS.wait)
  })

  it("com muita voz na frente, o download quase para; meio a meio, ele guarda a sua parte", () => {
    const priority = run({ discipline: "priority", rate: 1000, calls: 10 })
    const halves = run({ discipline: "halves", rate: 1000, calls: 10 })
    expect(priority.lost).toBe(0)
    expect(priority.download).toBeLessThan(250)
    expect(halves.download).toBeGreaterThan(450)
    // The price: more voice than half of the link has room for.
    expect(halves.lost).toBeGreaterThanOrEqual(QUEUE_LIMITS.lost)
  })

  it("com pouca voz, meio a meio protege tanto quanto a prioridade", () => {
    const [priority, halves] = (["priority", "halves"] as const).map((discipline) => run({ discipline, rate: 1000 }))
    expect(halves).toMatchObject({ wait: priority.wait, lost: 0, download: priority.download })
  })

  it("nenhuma ordem cria espaço: com voz demais, até a prioridade descarta", () => {
    expect(run({ discipline: "priority", rate: 512, calls: 10 }).lost).toBeGreaterThanOrEqual(QUEUE_LIMITS.lost)
  })

  it("não deixa mais pacotes à espera do que cabem, e acaba depois do último", () => {
    const { packets } = run({ rate: 512, room: 10 })
    for (const { arrives } of packets) {
      const waiting = packets.filter(({ arrives: came, starts }) => starts !== null && came <= arrives && starts > arrives)
      expect(waiting.length).toBeLessThanOrEqual(10)
    }
    expect(packets.every(({ ends }) => endOfQueue(packets) > (ends ?? 0))).toBe(true)
  })
})
