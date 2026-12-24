import {
  JOIN_STEPS,
  KEY_LENGTH,
  KEY_ROUNDS,
  LAPTOP_MAC,
  NONCE_LENGTH,
  ROUTER_MAC,
  SSID,
  type JoinStepId,
} from "@/constants/wifi"

import { concat, createHmac, pbkdf2 } from "./sha1"

const encode = (text: string) => new TextEncoder().encode(text)

const compare = (a: Uint8Array, b: Uint8Array) => {
  const i = a.findIndex((byte, at) => byte !== b[at])
  return i < 0 ? 0 : a[i] - b[i]
}
const inOrder = (a: Uint8Array, b: Uint8Array) => (compare(a, b) < 0 ? concat(a, b) : concat(b, a))

/** Key that depends only on the password and on the name of the network. */
export const networkKey = (password: string, ssid: string = SSID) =>
  pbkdf2(encode(password), encode(ssid), KEY_ROUNDS, KEY_LENGTH)

/** Key of this session, as WPA2 derives it: both sides get the same one without ever sending it. */
export function sessionKey(master: Uint8Array, routerNonce: Uint8Array, laptopNonce: Uint8Array) {
  const seed = concat(
    encode("Pairwise key expansion"),
    Uint8Array.of(0),
    inOrder(Uint8Array.from(ROUTER_MAC), Uint8Array.from(LAPTOP_MAC)),
    inOrder(routerNonce, laptopNonce),
  )
  const hmac = createHmac(master)
  // 48 bytes: one part signs the handshake, another protects the group key, and the last one encrypts data.
  return concat(...[0, 1, 2].map((i) => hmac(concat(seed, Uint8Array.of(i))))).slice(0, 48)
}

/** Proof of knowing the session key, made with its first 16 bytes. */
export const signature = (session: Uint8Array, nonce: Uint8Array) =>
  createHmac(session.slice(0, 16))(concat(encode("mensagem 2"), nonce)).slice(0, 16)

/** What anyone within reach can record. */
export type Capture = Readonly<{ ssid: string, routerNonce: Uint8Array, laptopNonce: Uint8Array, proof: Uint8Array }>

export type Join = Readonly<{
  /** Messages exchanged. With a wrong password, the router goes silent after the second one of the key. */
  steps: readonly JoinStepId[]
  joined: boolean
  capture: Capture
  /** Never on the air: keys calculated by the laptop. */
  master: Uint8Array
  session: Uint8Array
}>

/** The whole conversation of a laptop that types a password into a network that has another, or the same. */
export function joinNetwork(typed: string, actual: string, random: () => number, ssid: string = SSID): Join {
  const nonce = () => Uint8Array.from({ length: NONCE_LENGTH }, () => Math.floor(random() * 256))
  const [routerNonce, laptopNonce] = [nonce(), nonce()]
  const master = networkKey(typed, ssid)
  const session = sessionKey(master, routerNonce, laptopNonce)
  const proof = signature(session, laptopNonce)
  const expected = signature(sessionKey(networkKey(actual, ssid), routerNonce, laptopNonce), laptopNonce)
  const joined = compare(proof, expected) === 0
  const ids = JOIN_STEPS.map(({ id }) => id)

  return {
    steps: joined ? ids : ids.slice(0, ids.indexOf("key-2") + 1),
    joined,
    capture: { ssid, routerNonce, laptopNonce, proof },
    master,
    session,
  }
}

/** Whether a password explains what was recorded. Nobody has to be asked, so guessing leaves no trace. */
export const explains = (password: string, { ssid, routerNonce, laptopNonce, proof }: Capture) =>
  compare(signature(sessionKey(networkKey(password, ssid), routerNonce, laptopNonce), laptopNonce), proof) === 0
