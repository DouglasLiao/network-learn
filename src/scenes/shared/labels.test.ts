import { describe, expect, it } from "vitest"

import { LABEL } from "@/constants/scene"

import { placeLabels, type LabelRequest } from "./labels"

const label = (x: number, y: number) => ({ x, y, width: 100, height: 20 })
const place = (labels: LabelRequest[], packet: Parameters<typeof placeLabels>[1] = null) =>
  placeLabels(labels, packet, { left: 0, right: 400, top: 0 })

describe("legendas da cena", () => {
  it("fica centrada sobre o aparelho, com a haste mais curta", () => {
    expect(place([label(200, 200)])).toEqual([{ stem: LABEL.stem, shift: 0 }])
  })

  it("passa por cima da animação que o aparelho tem", () => {
    expect(place([{ ...label(200, 200), clearance: 30 }])[0].stem).toBe(LABEL.stem + 30)
  })

  it("entra na tela perto da borda, sem se soltar da haste", () => {
    const [left, right, gone] = place([label(20, 100), label(390, 200), label(-300, 300)])
    expect(left.shift).toBe(50 + LABEL.margin - 20)
    expect(right.shift).toBe(-50 - LABEL.margin + 10)
    expect(gone.shift).toBe(50)
  })

  it("encurta a haste para não sair pelo topo, sem descer do aparelho", () => {
    expect(place([label(200, 40)])[0].stem).toBe(40 - LABEL.margin - 20)
    expect(place([label(200, 10)])[0].stem).toBe(0)
  })

  it("sobe acima da legenda vizinha, sem mexer na de baixo", () => {
    const [above, below] = place([label(180, 195), label(220, 200)])
    expect(below.stem).toBe(LABEL.stem)
    expect(195 - above.stem).toBe(200 - LABEL.stem - 20 - LABEL.gap)
  })

  it("dá passagem ao pacote e ignora o que passa longe", () => {
    const packet = { left: 190, right: 210, top: 150, bottom: 175 }
    const [raised, still] = place([label(200, 200), label(340, 200)], packet)
    expect(200 - raised.stem).toBe(150 - LABEL.gap)
    expect(still.stem).toBe(LABEL.stem)
  })

  it("continua subindo quando o novo lugar também está ocupado", () => {
    const places = place([label(200, 200), label(200, 199), label(200, 198)])
    const bottoms = places.map(({ stem }, i) => 200 - i - stem)
    expect(bottoms[0] - bottoms[1]).toBe(20 + LABEL.gap)
    expect(bottoms[1] - bottoms[2]).toBe(20 + LABEL.gap)
  })
})
