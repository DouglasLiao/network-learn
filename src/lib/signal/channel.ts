import { CODECS, type LineCode } from "./line-codes";

export type LineConfig = Readonly<{
  code: LineCode;
  /** Meters. */
  distance: number;
  /** Standard deviation of the noise, in volts. */
  noise: number;
  /** Rebuilds the signal halfway. */
  repeater: boolean;
}>;

export type Transmission = Readonly<{
  /** Voltage over time at each end, SAMPLES_PER_SYMBOL values per symbol. */
  sent: readonly number[];
  received: readonly number[];
  /** Bits understood at the far end. */
  decoded: string;
  /** Positions of the wrong ones. */
  errors: readonly number[];
}>;

export const SAMPLES_PER_SYMBOL = 8;
/** Hertz. The cable then takes up to 2 million symbols per second (Nyquist). */
export const BANDWIDTH = 1e6;
export const SYMBOL_RATE = 2 * BANDWIDTH;
/** Decibels per meter. Exaggerated: a real cable loses less at this frequency. */
const LOSS = 0.1;

/** Fraction of the voltage left after some meters of cable. */
export const attenuation = (meters: number) => 10 ** ((-LOSS * meters) / 20);

/** Independent, normally distributed values that depend only on the seed. */
export function createNoise(seed: number) {
  let state = seed;
  const uniform = () => {
    // Mulberry32.
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
  // Box-Muller; 1 - u avoids the logarithm of zero.
  return () => Math.sqrt(-2 * Math.log(1 - uniform())) * Math.cos(2 * Math.PI * uniform());
}

const hopLength = ({ distance, repeater }: LineConfig) => (repeater ? distance / 2 : distance);

function crossHop(bits: string, config: LineConfig, noise: () => number) {
  const { encode, decode } = CODECS[config.code];
  const gain = attenuation(hopLength(config));
  const sent = encode(bits).flatMap((level) => Array<number>(SAMPLES_PER_SYMBOL).fill(level));
  const received = sent.map((level) => level * gain + noise() * config.noise);
  // The receiver looks once at each symbol, in the middle.
  const symbols = received.filter((_, i) => i % SAMPLES_PER_SYMBOL === SAMPLES_PER_SYMBOL / 2).map((v) => v / gain);
  return { sent, received, decoded: decode(symbols) };
}

/** Sends the bits once. The same seed always brings the same noise. */
export function transmit(bits: string, config: LineConfig, seed: number): Transmission {
  const noise = createNoise(seed);
  const first = crossHop(bits, config, noise);
  // A repeater reads the bits and writes them again, mistakes included.
  const last = config.repeater ? crossHop(first.decoded, config, noise) : first;
  const errors = Array.from(bits, (_, i) => i).filter((i) => last.decoded[i] !== bits[i]);
  return { sent: first.sent, received: last.received, decoded: last.decoded, errors };
}

/** Bits per second carried by the chosen code. */
export const bitRate = ({ code }: LineConfig) => SYMBOL_RATE / CODECS[code].symbolsPerBit;

/** Signal-to-noise ratio at the end of a hop, as a ratio of powers. */
export function signalToNoise(config: LineConfig) {
  const levels = CODECS[config.code].encode("00011110");
  const power = levels.reduce((sum, level) => sum + level ** 2, 0) / levels.length;
  return (power * attenuation(hopLength(config)) ** 2) / config.noise ** 2;
}

/** Shannon's limit: no code gets more bits per second through without errors. */
export const capacity = (config: LineConfig) => BANDWIDTH * Math.log2(1 + signalToNoise(config));

export const toDecibels = (ratio: number) => 10 * Math.log10(ratio);
