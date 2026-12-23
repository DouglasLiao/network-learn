import { describe, expect, it } from "vitest";

import { corrupt, encode, isIntact, remainder } from "./crc";
import { BROADCAST, SwitchedLan } from "./switched-lan";

const GENERATOR = "10011";
const pattern = (value: number, length: number) => value.toString(2).padStart(length, "0");

describe("crc", () => {
  it("matches textbook examples", () => {
    // Kurose and Ross, section 5.2.3.
    expect(encode("101110", "1001")).toBe("101110011");
    // Classic example with the generator used in the lesson.
    expect(encode("1101011011", GENERATOR)).toBe("11010110111110");
  });

  it("misses exactly the errors that are multiples of the generator", () => {
    const sent = encode("01000111", GENERATOR);
    let missed = 0;
    for (let value = 1; value < 2 ** sent.length; value++) {
      const error = pattern(value, sent.length);
      const intact = isIntact(corrupt(sent, error), GENERATOR);
      expect(intact).toBe(!remainder(error, GENERATOR).includes("1"));
      if (intact) missed++;
    }
    expect(missed).toBe(2 ** 8 - 1);
  });

  it("catches every burst up to the number of check bits", () => {
    const sent = encode("01000111", GENERATOR);
    for (let burst = 1; burst < 2 ** 4; burst++) {
      for (let shift = 0; shift <= sent.length - 4; shift++) {
        expect(isIntact(corrupt(sent, pattern(burst * 2 ** shift, sent.length)), GENERATOR)).toBe(false);
      }
    }
  });
});

describe("switch", () => {
  const good = encode("01000111", GENERATOR);
  const start = () => {
    const lan = new SwitchedLan(["A", "B", "C", "D"], GENERATOR);
    const send = (source: string, destination: string, error = "0".repeat(good.length)) => {
      lan.send({ source, destination, bits: corrupt(good, error), corrupted: error.includes("1") });
      for (let i = 0; i < 40; i++) lan.advance(0.1);
    };
    return { lan, send };
  };

  it("floods unknown addresses, and only the destination keeps the frame", () => {
    const { lan, send } = start();
    send("A", "C");
    expect(lan.state).toMatchObject({ table: { A: 1 }, flooded: 1, forwarded: 0, delivered: 1 });
    expect(lan.state.outcomes).toEqual({ B: "ignored", C: "delivered", D: "ignored" });
    expect(lan.frames).toHaveLength(0);
  });

  it("uses a single port once it has seen the destination send something", () => {
    const { lan, send } = start();
    send("A", "C");
    send("A", "C");
    expect(lan.state.flooded).toBe(2);
    send("C", "A");
    expect(lan.state).toMatchObject({ table: { A: 1, C: 3 }, forwarded: 1 });
    expect(lan.state.outcomes).toEqual({ A: "delivered" });
  });

  it("always floods broadcasts, and everyone keeps them", () => {
    const { lan, send } = start();
    send("B", BROADCAST);
    send("B", BROADCAST);
    expect(lan.state.flooded).toBe(2);
    expect(lan.state.outcomes).toEqual({ A: "delivered", C: "delivered", D: "delivered" });
  });

  it("floods again after losing its table", () => {
    const { lan, send } = start();
    send("C", "A");
    lan.forgetAddresses();
    expect(lan.state).toMatchObject({ table: {}, outcomes: {}, lastEvent: null });
    send("A", "C");
    expect(lan.state).toMatchObject({ flooded: 2, forwarded: 0 });
  });

  it("drops damaged frames without learning from them", () => {
    const { lan, send } = start();
    send("A", "C", "000010000000");
    expect(lan.state).toMatchObject({ table: {}, rejected: 1, delivered: 0 });
  });

  it("lets through an error shaped like the generator", () => {
    const { lan, send } = start();
    send("A", "C", "001001100000");
    expect(lan.state).toMatchObject({ rejected: 0, undetected: 1 });
    expect(lan.state.outcomes.C).toBe("delivered-corrupted");
  });
});
