import type { LegendItem } from "@/constants/colors"
import type { LineConfig } from "@/engines/signal/channel"
import type { LineCode } from "@/engines/signal/line-codes"
import type { Radio, SchemeId } from "@/engines/signal/modulation"
import type { Sampling } from "@/engines/signal/sampling"

/** The three experiments of the lesson. */
export const SIGNAL_MODES = [
  { id: "cable", label: "Cabo" },
  { id: "sampling", label: "Amostragem" },
  { id: "modulation", label: "Modulação" },
] as const
export type SignalMode = (typeof SIGNAL_MODES)[number]["id"]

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
/** The same for the radio of the modulation experiment. */
export const RADIO_RATE_SCALE = 400

/** Byte used to compare two codes side by side. */
export const COMPARED_BYTE = "01001011"

/** Kilohertz and samples per millisecond. */
export const INITIAL_SAMPLING: Sampling = { signal: 3, rate: 12 }
export const SIGNAL_FREQUENCY_RANGE = { min: 1, max: 10 }
export const SAMPLING_RATE_RANGE = { min: 2, max: 24 }
/** Milliseconds shown in the drawings of the sampling. */
export const SAMPLED_TIME = 1

export const INITIAL_RADIO: Radio = { scheme: "psk", bandwidth: 20, snr: 20 }
/** Megahertz, as wide as the channels of Wi-Fi. */
export const RADIO_BANDWIDTH_RANGE = { min: 5, max: 40, step: 5 }
/** Decibels. */
export const RADIO_SNR_RANGE = { min: 0, max: 30 }
/** Every scheme fits a whole number of symbols in these bits. */
export const MODULATED_BITS = "010011110110"
/** Cycles of the carrier along those bits. */
export const CARRIER_CYCLES = 12
/** Symbols received to count the mistakes, and how many of them are drawn. */
export const RECEIVED_SYMBOLS = 4000
export const DRAWN_SYMBOLS = 400

export const SCHEME_TEXT: Record<SchemeId, { name: string, detail: string }> = {
  ask: { name: "ASK, 2 amplitudes", detail: "Onda forte é 1, onda ausente é 0." },
  fsk: { name: "FSK, 2 frequências", detail: "Onda rápida é 1, onda lenta é 0. Gasta o dobro da banda." },
  psk: { name: "PSK, 4 fases", detail: "O ponto de partida da onda muda. Cada fase vale dois bits." },
  qam16: { name: "QAM, 16 pontos", detail: "Muda fase e amplitude juntas. Cada ponto vale quatro bits." },
  qam64: { name: "QAM, 64 pontos", detail: "Mais pontos no mesmo espaço. Cada um vale seis bits, e qualquer ruído confunde." },
}

export const SAMPLING_LEGEND: readonly LegendItem[] = [
  { color: "layer-physical", label: "Sinal original" },
  { color: "layer-network", label: "Sinal reconstruído" },
  { color: "ink", label: "Amostra" },
]
export const RADIO_LEGEND: readonly LegendItem[] = [{ color: "layer-physical", label: "Onda modulada" }]
