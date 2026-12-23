import { describe, expect, it } from "vitest";

import { attenuation, bitRate, capacity, createNoise, signalToNoise, toDecibels, transmit, type LineConfig } from "./channel";
import { CODECS, type LineCode } from "./line-codes";
import { RepeatingLine } from "./line";

const BITS = "0100011101101111";
const CONFIG: LineConfig = { code: "nrz", distance: 50, noise: 0.1, repeater: false };
const CODES = Object.keys(CODECS) as LineCode[];

/** Share of wrong bits over many transmissions. */
function errorRate(config: LineConfig, rounds = 2000) {
  let errors = 0;
  for (let seed = 0; seed < rounds; seed++) errors += transmit(BITS, config, seed).errors.length;
  return errors / (rounds * BITS.length);
}

describe("line codes", () => {
  it.each(CODES)("%s recovers every byte", (code) => {
    const { encode, decode, symbolsPerBit } = CODECS[code];
    for (let byte = 0; byte < 256; byte++) {
      const bits = byte.toString(2).padStart(8, "0");
      const symbols = encode(bits);
      expect(symbols).toHaveLength(8 * symbolsPerBit);
      expect(decode(symbols)).toBe(bits);
    }
  });

  it("manchester changes level in the middle of every bit", () => {
    const symbols = CODECS.manchester.encode("00001111");
    for (let i = 0; i < symbols.length; i += 2) expect(symbols[i]).toBe(-symbols[i + 1]);
  });
});

describe("channel", () => {
  it("loses 20 dB in 200 m, a tenth of the voltage", () => {
    expect(attenuation(200)).toBeCloseTo(0.1);
    expect(toDecibels(signalToNoise(CONFIG))).toBeCloseTo(15);
  });

  it("uses normally distributed noise", () => {
    const next = createNoise(7);
    const values = Array.from({ length: 50_000 }, next);
    const mean = values.reduce((a, b) => a + b) / values.length;
    const variance = values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length;
    expect(Math.abs(mean)).toBeLessThan(0.02);
    expect(Math.abs(variance - 1)).toBeLessThan(0.03);
  });

  it("makes as many mistakes as theory predicts", () => {
    // Two levels, signal as strong as noise: Q(1) = 15.87%.
    expect(Math.abs(errorRate({ ...CONFIG, distance: 200 }) - 0.1587)).toBeLessThan(0.01);
    // Comparing two halves averages the noise out: Q(√2) = 7.86%.
    expect(Math.abs(errorRate({ ...CONFIG, code: "manchester", distance: 200 }) - 0.0786)).toBeLessThan(0.01);
  });

  it("gets through long cables with a repeater", () => {
    expect(errorRate({ ...CONFIG, distance: 200, repeater: true })).toBeLessThan(0.003);
  });

  it("charges for the speed of four levels with more mistakes", () => {
    const pam4: LineConfig = { ...CONFIG, code: "pam4" };
    expect(bitRate(pam4)).toBe(2 * bitRate(CONFIG));
    expect(errorRate(CONFIG)).toBe(0);
    expect(errorRate(pam4)).toBeGreaterThan(0.01);
    expect(errorRate({ ...pam4, distance: 10, noise: 0.04 })).toBe(0);
  });

  it("computes Shannon's limit", () => {
    // Signal and noise with the same power: one bit per second per hertz.
    expect(capacity({ ...CONFIG, distance: 200 })).toBeCloseTo(1e6);
    expect(capacity({ ...CONFIG, distance: 200, repeater: true })).toBeCloseTo(1e6 * Math.log2(11));
  });
});

describe("repeating line", () => {
  it("counts finished transmissions and starts over when reconfigured", () => {
    const line = new RepeatingLine(BITS, CONFIG);
    for (let i = 0; i < 80; i++) line.advance(0.1);
    expect(line.state).toMatchObject({ bitsSent: 48, bitErrors: 0, cleanStreak: 3 });
    line.configure({ distance: 200, noise: 0.3 });
    expect(line.state).toMatchObject({ bitsSent: 0, cleanStreak: 0 });
    for (let i = 0; i < 10; i++) line.finish();
    expect(line.state.bitErrors).toBeGreaterThan(0);
  });
});
