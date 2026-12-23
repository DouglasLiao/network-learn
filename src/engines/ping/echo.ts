import { ECHO_CHANGES, ECHO_REQUEST, type EchoFieldId } from "@/constants/ping"
import { internetChecksum } from "@/engines/arrival/checksums"

const CHECKSUM_OFFSET = 2
const HEADER_LENGTH = 8
export const REQUEST_TYPE = 8
export const REPLY_TYPE = 0

type EchoMessage = { type: number, identifier: number, sequence: number, data: string, checksum?: number }

/** Bytes of an ICMP echo message (RFC 792). Without a checksum, writes the right one. */
export function encodeEcho({ type, identifier, sequence, data, checksum }: EchoMessage) {
  const bytes = new Uint8Array(HEADER_LENGTH + data.length)
  const view = new DataView(bytes.buffer)
  view.setUint8(0, type)
  view.setUint16(4, identifier)
  view.setUint16(6, sequence)
  bytes.set(new TextEncoder().encode(data), HEADER_LENGTH)
  view.setUint16(CHECKSUM_OFFSET, checksum ?? internetChecksum(bytes))
  return bytes
}

export const checksumOf = (bytes: Uint8Array) => (bytes[CHECKSUM_OFFSET] << 8) | bytes[CHECKSUM_OFFSET + 1]

export const REQUEST = encodeEcho({ type: REQUEST_TYPE, ...ECHO_REQUEST })

/** What was changed from the request to write the reply. */
export type Changes = ReadonlySet<EchoFieldId>

export type Verdict =
  | "accepted"
  /** Addressed to the very computer that sends it, so it never leaves. */
  | "to-itself"
  | "damaged"
  /** Still a request: the other side would answer it. */
  | "still-request"
  | "stranger"
  | "out-of-order"
  | "altered"

export function writeReply(changes: Changes) {
  const pick = <T,>(field: EchoFieldId, kept: T, changed: T) => (changes.has(field) ? changed : kept)
  return encodeEcho({
    type: pick("type", REQUEST_TYPE, REPLY_TYPE),
    identifier: pick("identifier", ECHO_REQUEST.identifier, ECHO_CHANGES.identifier),
    sequence: pick("sequence", ECHO_REQUEST.sequence, ECHO_CHANGES.sequence),
    data: pick("data", ECHO_REQUEST.data, ECHO_CHANGES.data),
    checksum: pick<number | undefined>("checksum", checksumOf(REQUEST), undefined),
  })
}

/** What happens to the reply, in the order in which each problem would show up. */
export function judgeReply(changes: Changes): Verdict {
  if (!changes.has("addresses")) return "to-itself"
  if (internetChecksum(writeReply(changes)) !== 0) return "damaged"
  if (!changes.has("type")) return "still-request"
  if (changes.has("identifier")) return "stranger"
  if (changes.has("sequence")) return "out-of-order"
  if (changes.has("data")) return "altered"
  return "accepted"
}
