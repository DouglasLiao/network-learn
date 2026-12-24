import { describe, expect, it } from "vitest"

import type { StopId } from "@/content/lessons"

import { Flight } from "./flight"
import { placeOf, shotAt } from "./world"

const ENLACE = "enlace"
const FISICA = "fisica"

/** Widths of the view, frame by frame. */
const fly = (flight: Flight, stop: StopId, seconds: number) =>
  Array.from({ length: seconds * 60 }, () => {
    flight.advance(stop, 1 / 60)
    return flight.width
  })

describe("câmera da jornada", () => {
  it.each([[ENLACE, FISICA], [FISICA, ENLACE]] as const)("da parada %s à %s, afasta e depois aproxima", (from, to) => {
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

  it("viaja para a direita até o mapa seguinte, girando no caminho", () => {
    const flight = new Flight("inicio")
    const places: number[] = []
    let turned = 0
    for (let i = 0; i < 360; i++) {
      flight.advance("ping-inicio", 1 / 60)
      places.push(flight.place)
      turned = Math.max(turned, flight.swing)
    }
    expect(places.every((place, i) => i === 0 || place >= places[i - 1])).toBe(true)
    expect(places[0]).toBeLessThan(1)
    expect(places.at(-1)).toBe(placeOf("ping"))
    expect(turned).toBeGreaterThan(0.4)
    expect(flight.swing).toBeCloseTo(0, 3)
    expect(flight.width).toBeCloseTo(shotAt("ping-inicio").view.width, 1)
  })

  it("muda de jornada no meio da viagem sem sair do lugar", () => {
    const flight = new Flight("inicio")
    fly(flight, "email-inicio", 1)
    const before = flight.place
    flight.advance("ping-inicio", 1 / 60)
    expect(Math.abs(flight.place - before)).toBeLessThan(1)
    fly(flight, "ping-inicio", 5)
    expect(flight.place).toBe(placeOf("ping"))
  })

  it("muda de rumo no meio do caminho sem saltos", () => {
    const flight = new Flight(ENLACE)
    const widths = [...fly(flight, FISICA, 0.5), ...fly(flight, "destino", 3)]
    widths.slice(1).forEach((width, i) => expect(Math.abs(width / widths[i] - 1)).toBeLessThan(0.1))
  })

  it("sem animação, corta direto para a parada, mesmo em outro mapa ou no meio de um voo", () => {
    const flight = new Flight(ENLACE)
    fly(flight, "ping-rede", 0.5)
    for (const stop of [FISICA, "ping-rede", "inicio"] as const) {
      flight.settle(stop)
      const { target, view } = shotAt(stop)
      expect(flight.target.toArray()).toEqual([...target])
      expect([flight.width, flight.height]).toEqual([view.width, view.height])
      expect([flight.place, flight.swing, flight.progress]).toEqual([placeOf(stop === "ping-rede" ? "ping" : "pagina"), 0, 1])
      // Turned on again, it stays where it is.
      const [width] = fly(flight, stop, 1 / 60)
      expect(width).toBeCloseTo(view.width)
    }
  })
})
