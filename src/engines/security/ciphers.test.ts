import { describe, expect, it } from "vitest"

import { CAESAR_RANGE, COURIER_LEG_TIME } from "@/constants/security"

import { ALICE, applyKey, BOB, makeKeys, seal, shiftLetters, tryEveryKey } from "./ciphers"
import { Delivery } from "./delivery"

const MESSAGE = "Olá, Bob! Às 22h, na Zona 9."

describe("caesar", () => {
  it("shifts letters around the alphabet and leaves the rest alone", () => {
    expect(shiftLetters("Xyz, abc 9!", 3)).toBe("Abc, def 9!")
  })

  it("falls to the 25 keys", () => {
    for (let key = CAESAR_RANGE.min; key <= CAESAR_RANGE.max; key++) {
      const { sealed, opened } = seal(MESSAGE, "caesar", key)
      expect(sealed).not.toBe(MESSAGE)
      expect(opened).toBe(MESSAGE)
      const readable = tryEveryKey(sealed).filter(({ text }) => text === MESSAGE)
      expect(readable).toEqual([{ key, text: MESSAGE }])
    }
  })
})

describe("rsa", () => {
  it("matches the textbook pair of keys", () => {
    expect(makeKeys({ p: 61, q: 53, e: 17 })).toEqual({
      public: { exponent: 17, n: 3233 },
      private: { exponent: 2753, n: 3233 },
    })
    expect(applyKey(65, BOB.public).result).toBe(2790)
  })

  it("undoes with one key what the other did, in both directions", () => {
    for (const pair of [ALICE, BOB]) {
      for (let byte = 0; byte < 256; byte++) {
        expect(applyKey(applyKey(byte, pair.public).result, pair.private).result).toBe(byte)
        expect(applyKey(applyKey(byte, pair.private).result, pair.public).result).toBe(byte)
      }
    }
  })

  it("hides a message closed for Bob, and not a signed one", () => {
    const secret = seal(MESSAGE, "public", 1)
    expect(secret.opened).toBe(MESSAGE)
    expect(secret.seenByEve).not.toBe(MESSAGE)
    expect(secret.size.sealed).toBe(2 * secret.size.original)
    expect(secret.work.open).toBeGreaterThan(secret.work.seal)

    const signed = seal(MESSAGE, "signature", 1)
    expect([signed.opened, signed.seenByEve]).toEqual([MESSAGE, MESSAGE])
  })
})

describe("delivery", () => {
  it("reaches Bob, and Eve only when she intercepts", () => {
    const delivery = new Delivery()
    delivery.intercept()
    delivery.advance(10)
    expect(delivery.legs).toEqual([])

    delivery.send()
    for (let i = 0; i < 40; i++) delivery.advance(COURIER_LEG_TIME / 10)
    expect([delivery.arrived, delivery.copied]).toEqual([true, false])
    delivery.intercept()
    for (let i = 0; i < 12; i++) delivery.advance(COURIER_LEG_TIME / 10)
    expect(delivery.copied).toBe(true)
    delivery.send()
    expect([delivery.arrived, delivery.copied]).toEqual([false, false])
  })
})
