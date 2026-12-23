import { describe, expect, it } from "vitest"

import { STOPS } from "@/content/lessons"

import { Flight } from "./flight"
import { shotAt } from "./timeline"

const stopOf = (id: string) => STOPS.findIndex((stop) => stop.id === id)
const ENLACE = stopOf("enlace")
const FISICA = stopOf("fisica")

/** Widths of the view, frame by frame. */
const fly = (flight: Flight, stop: number, seconds: number) =>
  Array.from({ length: seconds * 60 }, () => {
    flight.advance(stop, 1 / 60)
    return flight.width
  })

describe("câmera da jornada", () => {
  it.each([[ENLACE, FISICA], [FISICA, ENLACE]])("da parada %i à %i, afasta e depois aproxima", (from, to) => {
    const flight = new Flight(from)
    const widths = fly(flight, to, 5)
    const wider = Math.max(shotAt(from).view.width, shotAt(to).view.width)

    expect(Math.max(...widths)).toBeGreaterThan(wider * 1.5)
    expect(widths.at(-1)).toBeCloseTo(shotAt(to).view.width, 1)
    expect(flight.target.x).toBeCloseTo(shotAt(to).target[0], 1)
  })

  it("fica parada enquanto a parada não muda", () => {
    const { width } = shotAt(ENLACE).view
    expect(fly(new Flight(ENLACE), ENLACE, 1).every((value) => Math.abs(value - width) < 1e-9)).toBe(true)
  })

  it("muda de rumo no meio do caminho sem saltos", () => {
    const flight = new Flight(ENLACE)
    const widths = [...fly(flight, FISICA, 0.5), ...fly(flight, stopOf("destino"), 3)]
    widths.slice(1).forEach((width, i) => expect(Math.abs(width / widths[i] - 1)).toBeLessThan(0.1))
  })

  it("com movimento reduzido, vai direto", () => {
    const flight = new Flight(ENLACE)
    flight.jump(FISICA)
    expect(flight.width).toBeCloseTo(shotAt(FISICA).view.width)
  })
})
