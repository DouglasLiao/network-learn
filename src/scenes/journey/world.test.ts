import { describe, expect, it } from "vitest"

import { MAP_SPACING } from "@/constants/scene"
import { JOURNEYS } from "@/content/journeys"
import names from "@/messages/pt-BR/maps.json"

import { MAPS, placeOf, shotAt } from "./world"

const RIGHT = [Math.SQRT1_2, -Math.SQRT1_2]

describe.each(JOURNEYS)("mapa de $id", ({ id, stops }) => {
  const map = MAPS[id]

  it("só liga e nomeia dispositivos que existem", () => {
    const nodes = Object.keys(map.nodes)
    expect(nodes).toEqual(expect.arrayContaining(map.links.flat()))
    for (const stop of stops) expect(nodes).toEqual(expect.arrayContaining([...shotAt(stop.id).focus]))
  })

  it("tem um nome para cada legenda", () => {
    const tags = stops.flatMap((stop) => (shotAt(stop.id).tags ?? []).map((tag) => tag.id))
    expect(Object.keys(names[id])).toEqual([...Object.keys(map.nodes), ...tags])
  })

  it("cabe no espaço entre dois mapas", () => {
    const sides = Object.values(map.nodes).map(({ position: [x, , z] }) => x * RIGHT[0] + z * RIGHT[1])
    expect(Math.max(...sides) - Math.min(...sides)).toBeLessThan(MAP_SPACING / 2)
  })
})

it("os mapas ficam lado a lado, na ordem do menu, e com cores próprias", () => {
  expect(JOURNEYS.map(({ id }) => placeOf(id))).toEqual(JOURNEYS.map((_, i) => i * MAP_SPACING))
  expect(new Set(JOURNEYS.map(({ ground }) => ground)).size).toBe(JOURNEYS.length)
  for (const color of ["plate", "cable"] as const) {
    expect(new Set(JOURNEYS.map(({ id }) => MAPS[id].theme[color])).size).toBe(JOURNEYS.length)
  }
})
