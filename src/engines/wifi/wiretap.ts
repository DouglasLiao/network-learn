import { TWIN_SITES, type ProtectionId, type TwinSiteId } from "@/constants/wifi"

import { joinNetwork, networkKey, sessionKey } from "./join"
import { commit, type Commit } from "./sae"
import { concat, createHmac } from "./sha1"

const encode = (text: string) => new TextEncoder().encode(text)
/** Bytes of the seal of each frame, as in WPA2. */
const SEAL = 8
/** Part of the session key that protects data. */
const dataKey = (session: Uint8Array) => session.slice(32, 48)

/** Same operation to close and to open. Stands in for AES, which is not worth writing again here. */
function cipher(key: Uint8Array, position: number, data: Uint8Array) {
  const hmac = createHmac(key)
  const stream = concat(
    ...Array.from({ length: Math.ceil(data.length / 20) }, (_, block) => hmac(Uint8Array.of(position, block))),
  )
  return data.map((byte, i) => byte ^ stream[i])
}
const sealOf = (key: Uint8Array, body: Uint8Array) => createHmac(key)(body).slice(0, SEAL)

/** What Eva heard while the notebook joined the network. */
type Heard = Readonly<{ routerNonce: Uint8Array, laptopNonce: Uint8Array, commits: readonly Commit[] }>

export type Recording = Readonly<{
  protection: ProtectionId
  /** Null if she only started later. */
  joining: Heard | null
  frames: readonly Uint8Array[]
}>

type Session = { key: Uint8Array | null, heard: Heard | null }

/** Joins two sides that may know different passwords. Null if they do not agree on a key. */
function agree(protection: ProtectionId, laptop: string, other: string, random: () => number): Session | null {
  if (protection === "open") return { key: null, heard: null }
  if (protection === "wpa2") {
    const { joined, session, capture } = joinNetwork(laptop, other, random)
    return joined ? { key: dataKey(session), heard: { ...capture, commits: [] } } : null
  }
  const [mine, theirs] = [commit(laptop, random), commit(other, random)]
  const [here, there] = [mine.finish(theirs.sent), theirs.finish(mine.sent)]
  if (here.some((byte, i) => byte !== there[i])) return null
  const [routerNonce, laptopNonce] = [here, there].map(() =>
    Uint8Array.from({ length: 32 }, () => Math.floor(random() * 256)),
  )
  return {
    key: dataKey(sessionKey(here, routerNonce, laptopNonce)),
    heard: { routerNonce, laptopNonce, commits: [mine.sent, theirs.sent] },
  }
}

/** An afternoon at the network, as Eva hears it from outside. `texts` is what the notebook sends, one per frame. */
export function record(
  protection: ProtectionId,
  password: string,
  heardJoining: boolean,
  texts: readonly string[],
  random: () => number,
): Recording {
  const session = agree(protection, password, password, random)
  return {
    protection,
    joining: heardJoining ? (session?.heard ?? null) : null,
    frames: texts.map((text, position) => {
      const data = encode(text)
      if (!session?.key) return data
      const body = cipher(session.key, position, data)
      return concat(body, sealOf(session.key, body))
    }),
  }
}

/**
 * What Eva reads in a recording, frame by frame; null is what stays closed. With the password she repeats the
 * calculation of the notebook. In WPA3 it leads nowhere: the key also needs a secret that was never sent.
 */
export function readRecording({ protection, joining, frames }: Recording, password: string | null): readonly (string | null)[] {
  if (protection === "open") return frames.map((frame) => new TextDecoder().decode(frame))
  if (!joining || password === null) return frames.map(() => null)
  const key = dataKey(sessionKey(networkKey(password), joining.routerNonce, joining.laptopNonce))
  return frames.map((frame, position) => {
    const [body, seal] = [frame.slice(0, -SEAL), frame.slice(-SEAL)]
    if (sealOf(key, body).some((byte, i) => byte !== seal[i])) return null
    return new TextDecoder().decode(cipher(key, position, body))
  })
}

export type TwinSettings = Readonly<{
  protection: ProtectionId
  /** Whether Eva has the password of the real network. */
  knows: boolean
  site: TwinSiteId
  /** Whether she answers in place of the site, instead of only passing messages along. */
  impersonates: boolean
}>

/** The notebook checks the name on the certificate and who signed it. */
type Certificate = Readonly<{ host: string, signedBy: "authority" | "herself" }>
const isValid = ({ host, signedBy }: Certificate, wanted: string) => host === wanted && signedBy === "authority"

/** `refused`: no key in common. `warned`: the browser stopped before sending anything. */
export type TwinOutcome = "refused" | "read" | "name-only" | "warned"

/** Visits a site through a false network with the same name as the real one. */
export function visitTwin(
  { protection, knows, site, impersonates }: TwinSettings,
  password: string,
  random: () => number,
): TwinOutcome {
  if (!agree(protection, password, knows ? password : "a wrong guess", random)) return "refused"
  const { host } = TWIN_SITES.find(({ id }) => id === site) ?? TWIN_SITES[0]
  if (site === "http") return "read"
  // No authority signs a certificate of the bank for Eva, so she signs it herself.
  return isValid({ host, signedBy: impersonates ? "herself" : "authority" }, host) ? "name-only" : "warned"
}
