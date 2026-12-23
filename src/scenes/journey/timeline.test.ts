import { Vector3 } from "three"
import { describe, expect, it } from "vitest"

import { TRIP } from "@/constants/scene"
import { STOPS } from "@/content/lessons"

import { packetAt, shotAt } from "./timeline"

const at = (stop: number, seconds: number) => {
  const point = new Vector3()
  const size = packetAt(stop, seconds, point)
  return { point, size }
}
const stopOf = (id: string) => STOPS.findIndex((stop) => stop.id === id)

describe("viagem do pacote", () => {
  it.each(STOPS.map(({ id }, i) => [id, i] as const))("%s: começa invisível no primeiro ponto", (_, stop) => {
    const { point, size } = at(stop, 0)
    expect(size).toBe(0)
    expect(point.toArray()).toEqual([...shotAt(stop).path[0]])
  })

  it("na tela inicial, sai do computador, chega ao servidor e recomeça", () => {
    const start = stopOf("inicio")
    const goal = new Vector3(...(shotAt(start).path.at(-1) ?? []))
    const samples = Array.from({ length: 600 }, (_, i) => at(start, i / 20))

    const arrived = samples.findIndex(({ point }) => point.distanceTo(goal) < 1e-6)
    expect(arrived).toBeGreaterThan(0)
    expect(samples[arrived].size).toBe(1)
    expect(goal.toArray()).toEqual([...(shotAt(stopOf("destino")).path.at(-1) ?? [])])
    expect(samples.slice(arrived).some(({ point }) => point.distanceTo(samples[0].point) < 0.01)).toBe(true)
  })

  it("anda sem saltos enquanto está visível", () => {
    for (let stop = 0; stop < STOPS.length; stop++) {
      for (let frame = 0; frame < 900; frame++) {
        const [now, next] = [at(stop, frame / 60), at(stop, (frame + 1) / 60)]
        if (Math.min(now.size, next.size) > 0.1) expect(now.point.distanceTo(next.point)).toBeLessThan(TRIP.speed / 20)
      }
    }
  })

  it("fica parado onde não há trajeto", () => {
    const stop = stopOf("aplicacao")
    expect(at(stop, 50)).toEqual({ point: at(stop, 1).point, size: 1 })
  })
})
