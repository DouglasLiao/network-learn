import { KEY_LENGTH, SAE_PRIME, SSID } from "@/constants/wifi"

import { concat, createHmac, sha1 } from "./sha1"

const PRIME = BigInt(SAE_PRIME)
const ONE = BigInt(1)
const TWO = BigInt(2)
/** How many numbers the group has. */
const ORDER = (PRIME - ONE) / TWO
/** Bytes that hold any number of the group. */
const SIZE = 8

const mod = (value: bigint, by: bigint) => ((value % by) + by) % by

function power(base: bigint, exponent: bigint) {
  let result = ONE
  for (let square = base, left = exponent; left > 0; left /= TWO, square = (square * square) % PRIME) {
    if (left % TWO === ONE) result = (result * square) % PRIME
  }
  return result
}

const toNumber = (bytes: Uint8Array) => bytes.reduce((total, byte) => total * BigInt(256) + BigInt(byte), BigInt(0))
const toBytes = (value: bigint) =>
  Uint8Array.from({ length: SIZE }, (_, i) => Number((value / BigInt(256) ** BigInt(SIZE - 1 - i)) % BigInt(256)))

/** Number that stands for the password. Squaring keeps it inside the group. */
export function passwordElement(password: string) {
  const digest = sha1(new TextEncoder().encode(`${SSID}:${password}`))
  return power(mod(toNumber(digest), PRIME - TWO) + TWO, TWO)
}

/** What goes through the air. Neither number tells the password or the secret. */
export type Commit = Readonly<{ scalar: bigint, element: bigint }>

/** One side of the exchange (RFC 7664). The secret is drawn for this visit and then thrown away. */
export function commit(password: string, random: () => number) {
  const draw = () => mod(toNumber(Uint8Array.from({ length: SIZE }, () => Math.floor(random() * 256))), ORDER - TWO) + TWO
  const base = passwordElement(password)
  const [secret, mask] = [draw(), draw()]
  const sent: Commit = { scalar: mod(secret + mask, ORDER), element: power(base, ORDER - mask) }

  /** Key of the network for this visit only, out of what the other side sent. */
  const finish = ({ scalar, element }: Commit) => {
    const shared = power((element * power(base, scalar)) % PRIME, secret)
    const hmac = createHmac(toBytes(shared))
    return concat(hmac(Uint8Array.of(0)), hmac(Uint8Array.of(1))).slice(0, KEY_LENGTH)
  }
  return { sent, finish }
}
