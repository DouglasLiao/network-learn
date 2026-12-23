/** SHA-1 (RFC 3174), HMAC (RFC 2104) and PBKDF2 (RFC 8018), as WPA2 uses them. Browsers only offer them over HTTPS. */

const BLOCK = 64
const DIGEST = 20
const INITIAL = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0]

const rotate = (value: number, bits: number) => (value << bits) | (value >>> (32 - bits))

const schedule = new Int32Array(80)

/** Mixes one block of 64 bytes into the state. */
function compress(state: Int32Array, view: DataView, offset: number) {
  for (let i = 0; i < 16; i++) schedule[i] = view.getInt32(offset + i * 4)
  for (let i = 16; i < 80; i++) {
    schedule[i] = rotate(schedule[i - 3] ^ schedule[i - 8] ^ schedule[i - 14] ^ schedule[i - 16], 1)
  }
  let a = state[0]
  let b = state[1]
  let c = state[2]
  let d = state[3]
  let e = state[4]
  for (let i = 0; i < 80; i++) {
    // No arrays here: this runs hundreds of thousands of times per password.
    let mixed = b ^ c ^ d
    let constant = i < 40 ? 0x6ed9eba1 : 0xca62c1d6
    if (i < 20) {
      mixed = (b & c) | (~b & d)
      constant = 0x5a827999
    } else if (i >= 40 && i < 60) {
      mixed = (b & c) | (b & d) | (c & d)
      constant = 0x8f1bbcdc
    }
    const next = (rotate(a, 5) + mixed + e + constant + schedule[i]) | 0
    e = d
    d = c
    c = rotate(b, 30)
    b = a
    a = next
  }
  state[0] += a
  state[1] += b
  state[2] += c
  state[3] += d
  state[4] += e
}

/** Hashes a message that comes after blocks already mixed into the state. */
function finish(start: Int32Array, message: Uint8Array, blocksBefore: number) {
  const state = start.slice()
  const padded = new Uint8Array(Math.ceil((message.length + 9) / BLOCK) * BLOCK)
  padded.set(message)
  padded[message.length] = 0x80
  const view = new DataView(padded.buffer)
  view.setUint32(padded.length - 4, (blocksBefore * BLOCK + message.length) * 8)
  for (let offset = 0; offset < padded.length; offset += BLOCK) compress(state, view, offset)

  const digest = new DataView(new ArrayBuffer(DIGEST))
  state.forEach((word, i) => digest.setInt32(i * 4, word))
  return new Uint8Array(digest.buffer)
}

export const sha1 = (message: Uint8Array) => finish(Int32Array.from(INITIAL), message, 0)

/** Keyed hash. The two blocks that depend only on the key are mixed once, which halves the work of PBKDF2. */
export function createHmac(key: Uint8Array) {
  const short = key.length > BLOCK ? sha1(key) : key
  const keyed = (mask: number) => {
    const block = new Uint8Array(BLOCK).fill(mask)
    short.forEach((byte, i) => (block[i] ^= byte))
    const state = Int32Array.from(INITIAL)
    compress(state, new DataView(block.buffer), 0)
    return state
  }
  const [inner, outer] = [keyed(0x36), keyed(0x5c)]
  return (message: Uint8Array) => finish(outer, finish(inner, message, 1), 1)
}

export function concat(...parts: readonly Uint8Array[]) {
  const joined = new Uint8Array(parts.reduce((sum, { length }) => sum + length, 0))
  let offset = 0
  for (const part of parts) {
    joined.set(part, offset)
    offset += part.length
  }
  return joined
}

/** Stretches a password into a key. */
export function pbkdf2(password: Uint8Array, salt: Uint8Array, rounds: number, length: number) {
  const hmac = createHmac(password)
  const blocks = Array.from({ length: Math.ceil(length / DIGEST) }, (_, i) => {
    let last = hmac(concat(salt, Uint8Array.of(0, 0, 0, i + 1)))
    const total = last.slice()
    for (let round = 1; round < rounds; round++) {
      last = hmac(last)
      for (let j = 0; j < DIGEST; j++) total[j] ^= last[j]
    }
    return total
  })
  return concat(...blocks).slice(0, length)
}
