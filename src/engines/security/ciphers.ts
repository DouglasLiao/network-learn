import { ALICE_PRIMES, BOB_PRIMES } from "@/constants/security"

export type CipherId = "caesar" | "public" | "signature"

const ALPHABET = 26

/** Moves each letter of the alphabet forward. Anything else stays as it is. */
export const shiftLetters = (text: string, key: number) =>
  text.replace(/[a-z]/gi, (letter) => {
    const first = letter <= "Z" ? 65 : 97
    return String.fromCharCode(first + ((letter.charCodeAt(0) - first + key + ALPHABET) % ALPHABET))
  })

/** The text under every possible key: that is all it takes to break the cipher. */
export const tryEveryKey = (text: string) =>
  Array.from({ length: ALPHABET - 1 }, (_, i) => ({ key: i + 1, text: shiftLetters(text, -(i + 1)) }))

/** One half of a pair of keys: raising to the exponent, modulo n. */
export type RsaKey = Readonly<{ exponent: number, n: number }>
export type KeyPair = Readonly<{ public: RsaKey, private: RsaKey }>

/** Inverse of a number modulo another, by the extended Euclidean algorithm. */
function invert(value: number, modulo: number) {
  let [previous, current] = [modulo, value]
  let [previousFactor, factor] = [0, 1]
  while (current !== 0) {
    const quotient = Math.floor(previous / current)
    ;[previous, current] = [current, previous - quotient * current]
    ;[previousFactor, factor] = [factor, previousFactor - quotient * factor]
  }
  return ((previousFactor % modulo) + modulo) % modulo
}

export function makeKeys({ p, q, e }: { p: number, q: number, e: number }): KeyPair {
  const n = p * q
  return { public: { exponent: e, n }, private: { exponent: invert(e, (p - 1) * (q - 1)), n } }
}

export const BOB = makeKeys(BOB_PRIMES)
export const ALICE = makeKeys(ALICE_PRIMES)

/** Square and multiply, counting the multiplications. The products stay exact while n is small. */
export function applyKey(value: number, { exponent, n }: RsaKey) {
  let result = 1
  let multiplications = 0
  for (const bit of exponent.toString(2)) {
    result = (result * result) % n
    multiplications++
    if (bit === "1") {
      result = (result * value) % n
      multiplications++
    }
  }
  return { result, multiplications }
}

const toBytes = (text: string) => Array.from(new TextEncoder().encode(text))
/** A wrong key gives numbers above a byte. Only the last eight bits are kept, as noise. */
const toText = (values: readonly number[]) =>
  new TextDecoder().decode(Uint8Array.from(values, (value) => value & 0xff)).replace(/[\p{C}\uFFFD]/gu, "·")

/** Each value takes two bytes. */
const VALUE_SIZE = 2

export type Envelope = Readonly<{
  cipher: CipherId
  /** What travels through the network, as the reader sees it. */
  sealed: string
  /** What Bob gets with the right key. */
  opened: string
  /** What Eve gets with the keys that everyone knows. For Caesar, she has to try them all. */
  seenByEve: string
  size: Readonly<{ original: number, sealed: number }>
  /** Sums or multiplications spent on each side. */
  work: Readonly<{ seal: number, open: number }>
}>

export function seal(message: string, cipher: CipherId, caesarKey: number): Envelope {
  const bytes = toBytes(message)
  const original = bytes.length
  if (cipher === "caesar") {
    const sealed = shiftLetters(message, caesarKey)
    const work = { seal: original, open: original }
    return { cipher, sealed, opened: shiftLetters(sealed, -caesarKey), seenByEve: sealed, size: { original, sealed: original }, work }
  }

  const [closing, opening] = cipher === "public" ? [BOB.public, BOB.private] : [ALICE.private, ALICE.public]
  const run = (values: readonly number[], key: RsaKey) => {
    const steps = values.map((value) => applyKey(value, key))
    return {
      values: steps.map(({ result }) => result),
      work: steps.reduce((sum, { multiplications }) => sum + multiplications, 0),
    }
  }
  const sealed = run(bytes, closing)
  const opened = run(sealed.values, opening)
  // Eve has both public keys. One of them undoes the signature, and neither undoes the secret.
  const known = cipher === "public" ? BOB.public : ALICE.public
  return {
    cipher,
    sealed: sealed.values.map((value) => value.toString(16).padStart(2 * VALUE_SIZE, "0")).join(" "),
    opened: toText(opened.values),
    seenByEve: toText(run(sealed.values, known).values),
    size: { original, sealed: original * VALUE_SIZE },
    work: { seal: sealed.work, open: opened.work },
  }
}
