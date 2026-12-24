import type { ColorToken } from "@/constants/colors"
import type { LineConfig } from "@/engines/signal/channel"
import type { LineCode } from "@/engines/signal/line-codes"
import type { Radio, SchemeId } from "@/engines/signal/modulation"
import type { Sampling } from "@/engines/signal/sampling"

/** The three experiments of the lesson. */
export const SIGNAL_MODES = ["cable", "sampling", "modulation"] as const
export type SignalMode = (typeof SIGNAL_MODES)[number]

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

export const LINE_CODES: readonly LineCode[] = ["nrz", "manchester", "pam4"]

/** Colors of each experiment. */
export const LEGENDS = {
  cable: [
    { color: "layer-physical", id: "high" },
    { color: "layer-network", id: "low" },
  ],
  sampling: [
    { color: "layer-physical", id: "original" },
    { color: "layer-network", id: "rebuilt" },
    { color: "ink", id: "sample" },
  ],
  modulation: [{ color: "layer-physical", id: "modulated" }],
} as const satisfies Record<SignalMode, readonly { color: ColorToken, id: string }[]>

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

export const SCHEME_IDS: readonly SchemeId[] = ["ask", "fsk", "psk", "qam16", "qam64"]
