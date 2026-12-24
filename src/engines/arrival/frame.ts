import {
  ETH_SIZE,
  FCS_SIZE,
  IP_SIZE,
  MISSING_PATH,
  SERVER,
  TCP_SIZE,
  type Defect,
  type FieldId,
  type LayerId,
} from "@/constants/arrival"

import { crc32, internetChecksum } from "./checksums"

/** Byte ranges that belong to each layer. Ethernet closes the frame as well as opening it. */
export function layoutOf(frame: Uint8Array): Record<LayerId, readonly (readonly [number, number])[]> {
  const ip = ETH_SIZE
  const tcp = ip + IP_SIZE
  const http = tcp + TCP_SIZE
  const fcs = frame.length - FCS_SIZE
  return {
    eth: [
      [0, ip],
      [fcs, frame.length],
    ],
    ip: [[ip, tcp]],
    tcp: [[tcp, http]],
    http: [[http, fcs]],
  }
}

const parseMac = (mac: string) => mac.split(":").map((part) => parseInt(part, 16))
const parseIp = (ip: string) => ip.split(".").map(Number)

/** TCP also covers the addresses, so that a segment cannot be taken for someone else's. */
function segmentChecksum(ipHeader: Uint8Array, segment: Uint8Array) {
  const pseudoHeader = [...ipHeader.subarray(12, 20), 0, ipHeader[9], segment.length >> 8, segment.length & 0xff]
  return internetChecksum(Uint8Array.from([...pseudoHeader, ...segment]))
}

/** Bytes of a request as they leave the last switch, with one thing wrong or nothing at all. */
export function buildFrame(defect: Defect): Uint8Array {
  const path = defect === "missing-page" ? MISSING_PATH : "/"
  const hostLine = defect === "missing-host" ? "" : `Host: ${SERVER.host}\r\n`
  const data = new TextEncoder().encode(`GET ${path} HTTP/1.1\r\n${hostLine}\r\n`)

  const frame = new Uint8Array(ETH_SIZE + IP_SIZE + TCP_SIZE + data.length + FCS_SIZE)
  const view = new DataView(frame.buffer)
  const ip = frame.subarray(ETH_SIZE, ETH_SIZE + IP_SIZE)
  const segment = frame.subarray(ETH_SIZE + IP_SIZE, frame.length - FCS_SIZE)

  frame.set(parseMac(defect === "other-machine" ? "02:00:00:00:00:51" : SERVER.mac), 0)
  frame.set(parseMac("02:00:00:00:00:01"), 6)
  view.setUint16(12, 0x0800)

  // Version 4, five words of header, no fragments, protocol 6.
  view.setUint8(ETH_SIZE, 0x45)
  view.setUint16(ETH_SIZE + 2, IP_SIZE + segment.length)
  view.setUint16(ETH_SIZE + 4, 0x3a7c)
  view.setUint16(ETH_SIZE + 6, 0x4000)
  view.setUint8(ETH_SIZE + 8, 57)
  view.setUint8(ETH_SIZE + 9, 6)
  ip.set(parseIp("203.0.113.20"), 12)
  ip.set(parseIp(defect === "other-address" ? "192.0.2.11" : SERVER.ip), 16)
  view.setUint16(ETH_SIZE + 10, internetChecksum(ip))

  const tcp = ETH_SIZE + IP_SIZE
  view.setUint16(tcp, 50_123)
  view.setUint16(tcp + 2, defect === "closed-port" ? 8081 : SERVER.port)
  view.setUint32(tcp + 4, SERVER.nextSequence - (defect === "duplicate" ? data.length : 0))
  view.setUint32(tcp + 8, 7001)
  // Five words of header, PSH and ACK.
  view.setUint16(tcp + 12, 0x5018)
  view.setUint16(tcp + 14, 64_240)
  segment.set(data, TCP_SIZE)
  view.setUint16(tcp + 16, segmentChecksum(ip, segment))

  // Bits flipped inside a router's memory: the next frame check is computed over the damage.
  if (defect === "header-checksum") frame[ETH_SIZE + 5] ^= 0x04
  if (defect === "segment-checksum") frame[tcp + TCP_SIZE + 5] ^= 0x02
  view.setUint32(frame.length - FCS_SIZE, crc32(frame.subarray(0, -FCS_SIZE)), true)
  // A bit flipped on the last cable.
  if (defect === "frame-check") frame[tcp + TCP_SIZE + 9] ^= 0x10

  return frame
}

export type Field = {
  id: FieldId
  /** Null when the packet does not bring it. */
  value: string | null
  /** What the server compares it with. */
  expected: string
  ok: boolean
}

const hex = (value: number, digits: number) => `0x${value.toString(16).padStart(digits, "0")}`

/** Reads every header from the bytes and compares it with what the server knows. */
export function inspect(frame: Uint8Array): Record<LayerId, readonly Field[]> {
  const view = new DataView(frame.buffer, frame.byteOffset, frame.length)
  const ip = frame.subarray(ETH_SIZE, ETH_SIZE + IP_SIZE)
  const segment = frame.subarray(ETH_SIZE + IP_SIZE, frame.length - FCS_SIZE)
  const tcp = ETH_SIZE + IP_SIZE

  const mac = Array.from(frame.subarray(0, 6), (byte) => byte.toString(16).padStart(2, "0")).join(":")
  const fcs = view.getUint32(frame.length - FCS_SIZE, true)
  const computedFcs = crc32(frame.subarray(0, -FCS_SIZE))

  /** Value a checksum field should have, given everything else around it. */
  const expected = (bytes: Uint8Array, at: number, sum: (bytes: Uint8Array) => number) => {
    const copy = Uint8Array.from(bytes)
    copy.fill(0, at, at + 2)
    return sum(copy)
  }
  const ipSum = view.getUint16(ETH_SIZE + 10)
  const computedIpSum = expected(ip, 10, internetChecksum)
  const tcpSum = view.getUint16(tcp + 16)
  const computedTcpSum = expected(segment, 16, (bytes) => segmentChecksum(ip, bytes))

  const address = ip.subarray(16, 20).join(".")
  const port = view.getUint16(tcp + 2)
  const sequence = view.getUint32(tcp + 4)

  const [requestLine, ...headers] = new TextDecoder().decode(segment.subarray(TCP_SIZE)).split("\r\n")
  const [method, path, version] = requestLine.split(" ")
  const host = headers.find((line) => line.startsWith("Host: "))?.slice(6)

  const check = (id: FieldId, value: string | null, expected: string, ok = value === expected): Field => ({
    id,
    value,
    expected,
    ok,
  })

  return {
    eth: [
      check("eth-destination", mac, SERVER.mac),
      check("eth-type", hex(view.getUint16(12), 4), "0x0800"),
      check("eth-check", hex(fcs, 8), hex(computedFcs, 8)),
    ],
    ip: [
      check("ip-destination", address, SERVER.ip),
      check("ip-protocol", String(ip[9]), "6"),
      check("ip-check", hex(ipSum, 4), hex(computedIpSum, 4)),
    ],
    tcp: [
      check("tcp-port", String(port), String(SERVER.port)),
      check("tcp-sequence", String(sequence), String(SERVER.nextSequence)),
      check("tcp-check", hex(tcpSum, 4), hex(computedTcpSum, 4)),
    ],
    http: [
      check("http-request", `${method} ${version}`, "GET HTTP/1.1", method === "GET"),
      check("http-path", path, SERVER.paths.join(", "), (SERVER.paths as readonly string[]).includes(path)),
      check("http-host", host ?? null, SERVER.host),
    ],
  }
}
