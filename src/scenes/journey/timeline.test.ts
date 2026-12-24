import { Vector3 } from "three"
import { describe, expect, it } from "vitest"

import { TRIP } from "@/constants/scene"
import { JOURNEYS } from "@/content/journeys"
import type { StopId } from "@/content/lessons"

import { arrivalAt, packetAt } from "./timeline"
import { MAPS, shotAt } from "./world"

const STOP_IDS = JOURNEYS.flatMap(({ stops }) => stops.map(({ id }) => id))

const at = (stop: StopId, seconds: number) => {
  const point = new Vector3()
  const size = packetAt(stop, seconds, point)
  return { point, size }
}

describe("viagem do pacote", () => {
  it.each(STOP_IDS)("%s: começa invisível no primeiro ponto", (stop) => {
    const { point, size } = at(stop, 0)
    expect(size).toBe(0)
    expect(point.toArray()).toEqual([...shotAt(stop).path[0]])
  })

  it("na tela inicial, sai do computador, chega ao servidor e recomeça", () => {
    const start = "inicio"
    const goal = new Vector3(...(shotAt(start).path.at(-1) ?? []))
    const samples = Array.from({ length: 600 }, (_, i) => at(start, i / 20))

    const arrived = samples.findIndex(({ point }) => point.distanceTo(goal) < 1e-6)
    expect(arrived).toBeGreaterThan(0)
    expect(samples[arrived].size).toBe(1)
    expect(goal.toArray()).toEqual([...(shotAt("destino").path.at(-1) ?? [])])
    expect(samples.slice(arrived).some(({ point }) => point.distanceTo(samples[0].point) < 0.01)).toBe(true)
  })

  it("no ping, vai ao servidor e volta ao computador", () => {
    const { path } = shotAt("ping-inicio")
    expect(path.at(-1)).toEqual(path[0])
    const { nodes } = MAPS.ping
    expect(path.some(([x, , z]) => x === nodes.server.position[0] && z === nodes.server.position[2])).toBe(true)
  })

  it("anda sem saltos enquanto está visível", () => {
    for (const stop of STOP_IDS) {
      for (let frame = 0; frame < 900; frame++) {
        const [now, next] = [at(stop, frame / 60), at(stop, (frame + 1) / 60)]
        if (Math.min(now.size, next.size) > 0.1) expect(now.point.distanceTo(next.point)).toBeLessThan(TRIP.speed / 20)
      }
    }
  })

  it("na parada Rede, não parece passar pelo Provedor C", () => {
    const [x, y, z] = MAPS.pagina.nodes.ispC.position
    /** Place on the screen, in the isometric view. */
    const seen = (left: number, height: number, near: number) => ({
      right: (left - near) * Math.SQRT1_2,
      up: height * Math.sqrt(2 / 3) - (left + near) / Math.sqrt(6),
    })
    const router = seen(x, y, z)
    const over = Array.from({ length: 900 }, (_, i) => at("rede", i / 60).point)
      .map((point) => seen(point.x, point.y, point.z))
      .filter(({ right }) => Math.abs(right - router.right) < 0.5)
    expect(over.length).toBeGreaterThan(0)
    for (const { up } of over) expect(up).toBeLessThan(router.up - 0.8)
  })

  it.each(STOP_IDS)("%s: na chegada, está visível no último ponto", (stop) => {
    const { point, size } = at(stop, arrivalAt(stop))
    expect(size).toBeCloseTo(1)
    expect(point.distanceTo(new Vector3(...(shotAt(stop).path.at(-1) ?? [])))).toBeLessThan(1e-6)
  })

  it("fica parado onde não há trajeto", () => {
    const stop = "aplicacao"
    expect(at(stop, 50)).toEqual({ point: at(stop, 1).point, size: 1 })
  })
})
