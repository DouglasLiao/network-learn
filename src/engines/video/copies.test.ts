import { describe, expect, it } from "vitest"

import { COPY_SPACE, COPY_START, type FilmId } from "@/constants/video"

import { chooseServer, deliver, NO_COPIES, stepAt, type CopyRequest } from "./copies"

const ask = (change: Partial<CopyRequest> = {}): CopyRequest => ({ ...COPY_START, ...change })
const watch = (films: readonly FilmId[]) =>
  films.reduce((last, film) => deliver(last.copies, ask({ film })), deliver(NO_COPIES, ask({ film: films[0] })))

describe("cópias de uma CDN", () => {
  it("busca na origem só na primeira vez", () => {
    const first = deliver(NO_COPIES, ask())
    const second = deliver(first.copies, ask())
    expect(first).toMatchObject({ server: "city", hit: false, again: false, evicted: null })
    expect(second).toMatchObject({ server: "city", hit: true, evicted: null })
    // The whole difference is a round trip to the origin.
    expect(first.total - second.total).toBe(300)
    expect(second.total).toBe(10 + 20 + 3 * 10)
  })

  it("descarta o filme visto há mais tempo, não o que chegou primeiro", () => {
    const { copies, evicted } = watch(["farol", "trem", "farol", "gato"])
    expect(evicted).toBe("trem")
    expect(copies.stored.city).toEqual(["gato", "farol"])
    expect(copies.stored.city).toHaveLength(COPY_SPACE)
    expect(copies.stored.abroad).toEqual([])
  })

  it("reconhece um filme que volta depois de descartado", () => {
    const { copies } = watch(["farol", "trem", "gato"])
    const back = deliver(copies, ask({ film: "farol" }))
    expect(back).toMatchObject({ hit: false, again: true, evicted: "trem" })
    expect(back.copies.dropped.city).toEqual(["trem"])
    expect(deliver(copies, ask({ film: "ilha" })).again).toBe(false)
  })

  it("escolhe pelo lugar do resolvedor, a não ser que ele avise a rede de quem pergunta", () => {
    expect(deliver(NO_COPIES, ask({ resolver: "distant" }))).toMatchObject({ server: "abroad", detour: true })
    expect(deliver(NO_COPIES, ask({ resolver: "distant-tells" }))).toMatchObject({ server: "city", detour: false })
  })

  it("desvia de servidor lotado ou fora do ar, sem chamar isso de escolha ruim", () => {
    const health = { city: "full", other: "ready", abroad: "ready" } as const
    expect(chooseServer("city", health)).toBe("other")
    expect(chooseServer("city", { ...health, other: "down" })).toBe("abroad")
    expect(deliver(NO_COPIES, ask({ health })).detour).toBe(false)
    // The other city would have been closer.
    expect(deliver(NO_COPIES, ask({ health, resolver: "distant" })).detour).toBe(true)
  })

  it("sem nenhuma cópia no ar, a origem entrega e nada é guardado", () => {
    const health = { city: "down", other: "full", abroad: "down" } as const
    const delivery = deliver(NO_COPIES, ask({ health }))
    expect(delivery).toMatchObject({ server: "origin", hit: true, detour: false, evicted: null })
    expect(delivery.copies).toBe(NO_COPIES)
  })

  it("mostra os passos em ordem, até o filme chegar", () => {
    const delivery = deliver(NO_COPIES, ask())
    delivery.steps.slice(1).forEach(({ from }, i) => expect(from).toBe(delivery.steps[i].to))
    expect(stepAt(delivery, 0)?.step.kind).toBe("name")
    expect(stepAt(delivery, 1000)).toBeNull()
    const times = [0, 0.5, 1, 2, 3].map((seconds) => stepAt(delivery, seconds)?.time ?? delivery.total)
    expect(times).toEqual([...times].sort((a, b) => a - b))
  })
})
