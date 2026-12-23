import type { LegendItem } from "@/constants/colors"
import type { LineConfig } from "@/engines/signal/channel"
import type { LineCode } from "@/engines/signal/line-codes"

/** "Go" in ASCII. */
export const SIGNAL_BITS = "0100011101101111"
export const INITIAL_LINE: LineConfig = { code: "nrz", distance: 50, noise: 0.1, repeater: false }

/** Meters. */
export const DISTANCE_RANGE = { min: 10, max: 200, step: 10 }
/** Hundredths of a volt, so that the steps are exact. */
export const NOISE_RANGE = { min: 2, max: 30, step: 2 }
/** Transmissions in a row that count as a reliable line. */
export const RELIABLE_STREAK = 3

export const SAMPLES_PER_SYMBOL = 8
/** Hertz. The cable then takes up to 2 million symbols per second (Nyquist). */
export const BANDWIDTH = 1e6
export const SYMBOL_RATE = 2 * BANDWIDTH
/** Decibels per meter. Exaggerated: a real cable loses less at this frequency. */
export const LOSS = 0.1
/** Bits of each PAM-4 level. Neighbors differ in a single bit, so the most common mistake costs only one. */
export const PAM4_PAIRS = ["00", "01", "11", "10"]
export const PAM4_LEVELS = [-1, -1 / 3, 1 / 3, 1]

/** Seconds that a transmission takes on screen. */
export const TIME_ON_CABLE = 2.5

export const LINE_CODES: Record<LineCode, { name: string, detail: string }> = {
  nrz: { name: "Dois níveis (NRZ)", detail: "1 é tensão alta e 0 é tensão baixa." },
  manchester: { name: "Manchester", detail: "Todo bit tem uma mudança no meio: subir é 1, descer é 0." },
  pam4: { name: "Quatro níveis (PAM-4)", detail: "Cada nível de tensão vale dois bits de uma vez." },
}

export const SIGNAL_LEGEND: readonly LegendItem[] = [
  { color: "layer-physical", label: "Tensão alta" },
  { color: "layer-network", label: "Tensão baixa" },
]

/** Volts from the middle to the top of each trace of the oscilloscope, and its width in SVG units. */
export const TRACE = { range: 1.4, width: 160 }
/** Mb/s at the end of the rate scale, just above what the best cable here allows. */
export const RATE_SCALE = 12
