import { CARRIER_CYCLES } from "@/constants/signal"
import { createRandom } from "@/engines/random"

import { createNoise } from "./channel"

export type SchemeId = "ask" | "fsk" | "psk" | "qam16" | "qam64"

/** Coordinates in the constellation: how much of each of the two components the symbol has. */
export type Point = readonly [x: number, y: number]

type Scheme = {
  bitsPerSymbol: number
  /** Symbols per second for each hertz of bandwidth. */
  symbolsPerHertz: number
  /** One per group of bits, with an average power of 1. */
  points: readonly Point[]
}

/** Square grid where neighbors differ in a single bit. */
function grid(side: number): Point[] {
  const gray = Array.from({ length: side }, (_, i) => i ^ (i >> 1))
  const levels = Array.from({ length: side }, (_, value) => 2 * gray.indexOf(value) - (side - 1))
  const points = levels.flatMap((x) => levels.map((y): Point => [x, y]))
  const power = points.reduce((sum, [x, y]) => sum + x ** 2 + y ** 2, 0) / points.length
  return points.map(([x, y]) => [x / Math.sqrt(power), y / Math.sqrt(power)])
}

export const SCHEMES: Readonly<Record<SchemeId, Scheme>> = {
  /** A weak and a strong wave. */
  ask: { bitsPerSymbol: 1, symbolsPerHertz: 1, points: [[0, 0], [Math.SQRT2, 0]] },
  /** Two frequencies, which are independent components. Each one needs its own share of the band. */
  fsk: { bitsPerSymbol: 1, symbolsPerHertz: 0.5, points: [[1, 0], [0, 1]] },
  psk: { bitsPerSymbol: 2, symbolsPerHertz: 1, points: grid(2) },
  qam16: { bitsPerSymbol: 4, symbolsPerHertz: 1, points: grid(4) },
  qam64: { bitsPerSymbol: 6, symbolsPerHertz: 1, points: grid(8) },
}

export type Radio = Readonly<{
  scheme: SchemeId
  /** Megahertz. */
  bandwidth: number
  /** Signal-to-noise ratio, in decibels. */
  snr: number
}>

/** Megabits per second. */
export const radioRate = ({ scheme, bandwidth }: Radio) =>
  bandwidth * SCHEMES[scheme].symbolsPerHertz * SCHEMES[scheme].bitsPerSymbol

/** Shannon's limit, in megabits per second. */
export const radioCapacity = ({ bandwidth, snr }: Radio) => bandwidth * Math.log2(1 + 10 ** (snr / 10))

export type Reading = { at: Point, wrong: boolean }

const distance = ([x1, y1]: Point, [x2, y2]: Point) => Math.hypot(x1 - x2, y1 - y2)

/** Random symbols as the receiver sees them. It takes each one for the nearest point of the constellation. */
export function receive({ scheme, snr }: Radio, count: number, seed = 1): Reading[] {
  const { points, symbolsPerHertz } = SCHEMES[scheme]
  const choose = createRandom(seed)
  const noise = createNoise(seed + 1)
  // Noise power splits between the two components. A slower symbol gathers more energy against it.
  const deviation = Math.sqrt(symbolsPerHertz / 2 / 10 ** (snr / 10))
  return Array.from({ length: count }, () => {
    const sent = points[Math.floor(choose() * points.length)]
    const at: Point = [sent[0] + noise() * deviation, sent[1] + noise() * deviation]
    return { at, wrong: points.some((point) => distance(point, at) < distance(sent, at)) }
  })
}

/** The modulated wave at a fraction of the way through the bits. */
export function modulate(scheme: SchemeId, bits: string, progress: number) {
  const { bitsPerSymbol, points } = SCHEMES[scheme]
  const symbols = bits.length / bitsPerSymbol
  const at = Math.min(progress * symbols, symbols - Number.EPSILON * symbols)
  const index = Math.floor(at)
  const value = parseInt(bits.slice(index * bitsPerSymbol, (index + 1) * bitsPerSymbol), 2)
  // The same number of cycles in every scheme, so that only the shape of the wave changes.
  const phase = 2 * Math.PI * CARRIER_CYCLES * progress
  if (scheme === "fsk") return Math.sin(phase * (value === 1 ? 1 : 0.5))
  const [x, y] = points[value]
  return x * Math.cos(phase) - y * Math.sin(phase)
}
