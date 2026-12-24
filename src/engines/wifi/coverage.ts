import {
  ACCESS_POINT,
  BANDS,
  CARRIER_SENSE,
  CHANNELS,
  FLOOR,
  MODULATIONS,
  NEIGHBOR,
  NEIGHBOR_CHANNEL,
  NOISE,
  PATH_EXPONENT,
  ROOMS,
  SYMBOL_TIME,
  TRANSMIT_POWER,
  WALLS,
  type BandId,
  type Modulation,
  type Point,
  type RoomId,
  type Wall,
} from "@/constants/wifi"

type Band = (typeof BANDS)[number]

const toRatio = (decibels: number) => 10 ** (decibels / 10)
const toDecibels = (ratio: number) => 10 * Math.log10(ratio)

/** On which side of a line a point is. */
const side = (from: Point, to: Point, { x, z }: Point) =>
  (to.x - from.x) * (z - from.z) - (to.z - from.z) * (x - from.x) > 0

const crosses = (a: Point, b: Point, { from, to }: Wall) =>
  side(from, to, a) !== side(from, to, b) && side(a, b, from) !== side(a, b, to)

export const wallsBetween = (a: Point, b: Point) => WALLS.filter((wall) => crosses(a, b, wall)).length

/** Power that arrives: it fades with the distance, with the frequency and with every wall. */
export function receivedPower(from: Point, to: Point, { frequency, wallLoss }: Band) {
  const meters = Math.max(1, Math.hypot(to.x - from.x, to.z - from.z))
  const firstMeter = 20 * Math.log10(frequency) - 27.55
  return TRANSMIT_POWER - firstMeter - 10 * PATH_EXPONENT * Math.log10(meters) - wallLoss * wallsBetween(from, to)
}

/** A wider channel lets more noise in. */
export const noiseFloor = ({ width }: Band) => NOISE.density + NOISE.figure + toDecibels(width * 1e6)

/** Share of the power of a channel of 20 MHz that falls into another one. */
export const overlap = (a: number, b: number) => Math.max(0, 1 - (Math.abs(a - b) * CHANNELS.step) / BANDS[0].width)

/** Mb/s of a single stream. */
export const rateOf = ({ bits, coding: [useful, sent] }: Modulation, { subcarriers }: Band) =>
  (bits * subcarriers * useful) / sent / SYMBOL_TIME / 1e6

const bestModulation = (snr: number) => MODULATIONS.findLast((modulation) => snr >= modulation.snr) ?? null

/**
 * What the neighbor does to the link: nothing, takes half of the turns, or talks at the same time and becomes noise.
 * `faint` is a neighbor on top of the channel, too weak here to slow this link down.
 */
export type Impact = "away" | "turns" | "noise" | "faint"

export type Reading = Readonly<{
  /** dBm. */
  signal: number
  /** Decibels above the noise. */
  snr: number
  walls: number
  modulation: Modulation | null
  impact: Impact
  /** Mb/s while it is your turn, and what is left of it over time. */
  rate: number
  yours: number
}>

/** What a notebook gets at some point of the house. The channel only matters in the band of the neighbor. */
export function measure(at: Point, bandId: BandId, channel: number): Reading {
  const band = BANDS.find(({ id }) => id === bandId) ?? BANDS[0]
  const signal = receivedPower(ACCESS_POINT, at, band)
  const noise = noiseFloor(band)
  const alone = bestModulation(signal - noise)

  const theirs = receivedPower(NEIGHBOR, at, band)
  const shared = bandId === "2.4" ? overlap(channel, NEIGHBOR_CHANNEL) : 0
  const takesTurns = shared === 1 && theirs >= CARRIER_SENSE
  const interference = takesTurns ? 0 : toRatio(theirs) * shared
  const snr = signal - toDecibels(toRatio(noise) + interference)
  const modulation = bestModulation(snr)

  const rate = modulation ? rateOf(modulation, band) : 0
  const impact = shared === 0 ? "away" : takesTurns ? "turns" : modulation === alone ? "faint" : "noise"
  return {
    signal,
    snr,
    walls: wallsBetween(ACCESS_POINT, at),
    modulation,
    impact,
    rate,
    yours: takesTurns ? rate / 2 : rate,
  }
}

export type Cell = Readonly<{ column: number, row: number }>

export const centerOf = ({ column, row }: Cell): Point => ({ x: column + 0.5, z: row + 0.5 })
export const cellAt = (index: number): Cell => ({ column: index % FLOOR.columns, row: Math.floor(index / FLOOR.columns) })

export const roomAt = ({ column, row }: Cell): RoomId =>
  (ROOMS.find(({ before, rows: [first, end] }) => column < before && row >= first && row < end) ?? ROOMS[0]).id

/** The whole floor, row by row. */
export const survey = (band: BandId, channel: number): readonly Reading[] =>
  Array.from({ length: FLOOR.columns * FLOOR.rows }, (_, i) => measure(centerOf(cellAt(i)), band, channel))
