/** Ways of turning bits into voltage levels, from -1 to 1. */
export type LineCode = "nrz" | "manchester" | "pam4";

type Codec = {
  symbolsPerBit: number;
  encode: (bits: string) => number[];
  /** Reads one value per symbol, already amplified back to the original levels. */
  decode: (symbols: readonly number[]) => string;
  /** Levels that separate one symbol from the next. */
  thresholds: readonly number[];
};

/** Neighboring levels differ in a single bit, so the most common mistake costs only one. */
const PAIRS = ["00", "01", "11", "10"];
const PAIR_LEVELS = [-1, -1 / 3, 1 / 3, 1];

const chunk = <T>(values: ArrayLike<T>, size: number): T[][] =>
  Array.from({ length: values.length / size }, (_, i) => Array.from({ length: size }, (_, j) => values[i * size + j]));

export const CODECS: Readonly<Record<LineCode, Codec>> = {
  nrz: {
    symbolsPerBit: 1,
    encode: (bits) => Array.from(bits, (bit) => (bit === "1" ? 1 : -1)),
    decode: (symbols) => symbols.map((value) => (value > 0 ? "1" : "0")).join(""),
    thresholds: [0],
  },
  /** As in classic Ethernet: 1 rises in the middle of the bit, 0 falls. */
  manchester: {
    symbolsPerBit: 2,
    encode: (bits) => Array.from(bits).flatMap((bit) => (bit === "1" ? [-1, 1] : [1, -1])),
    decode: (symbols) =>
      chunk(symbols, 2)
        .map(([first, second]) => (second > first ? "1" : "0"))
        .join(""),
    thresholds: [0],
  },
  pam4: {
    symbolsPerBit: 0.5,
    encode: (bits) => chunk(bits, 2).map((pair) => PAIR_LEVELS[PAIRS.indexOf(pair.join(""))]),
    decode: (symbols) => symbols.map((value) => PAIRS[value < -2 / 3 ? 0 : value < 0 ? 1 : value < 2 / 3 ? 2 : 3]).join(""),
    thresholds: [-2 / 3, 0, 2 / 3],
  },
};
