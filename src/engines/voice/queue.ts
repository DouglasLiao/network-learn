import {
  CALL_COUNTS,
  DOWNLOAD,
  LINK_RATES,
  OTHER_CALLS,
  PACKET_BYTES,
  PACKET_COUNT,
  PACKET_TIME,
  QUEUE_TRAVEL,
  type Discipline,
  type Traffic,
} from "@/constants/voice"
import { createRandom } from "@/engines/random"

export type QueueSettings = Readonly<{
  discipline: Discipline
  rate: (typeof LINK_RATES)[number]["rate"]
  calls: (typeof CALL_COUNTS)[number]
  /** Packets that fit in each line. */
  room: number
}>

/** Moments are milliseconds since the start of the speech. A packet that found the line full never starts to leave. */
export type QueuedPacket = Readonly<{
  traffic: Traffic
  arrives: number
  starts: number | null
  ends: number | null
}>

type Waiting = { traffic: Traffic, arrives: number, starts: number | null, ends: number | null, tag: number }

const bytesOf = (traffic: Traffic) => PACKET_BYTES[traffic === "download" ? "download" : "voice"]

/** Milliseconds that a packet keeps the link busy. */
export const timeToLeave = (traffic: Traffic, rate: number) => (bytesOf(traffic) * 8) / rate

/** Everything that reaches the router, in order. */
function arrivals(calls: number): Waiting[] {
  const packets: Waiting[] = []
  const add = (traffic: Traffic, arrives: number) => packets.push({ traffic, arrives, starts: null, ends: null, tag: 0 })
  const random = createRandom(OTHER_CALLS.seed)
  for (let i = 0; i < PACKET_COUNT; i++) add("mine", i * PACKET_TIME)
  for (let call = 1; call < calls; call++) {
    const phase = random() * PACKET_TIME
    for (let i = 0; i < PACKET_COUNT; i++) add("others", i * PACKET_TIME + phase + random() * OTHER_CALLS.shake)
  }
  for (let start = DOWNLOAD.from; start < DOWNLOAD.to; start += DOWNLOAD.every) {
    for (let i = 0; i < DOWNLOAD.burst; i++) add("download", start + i * DOWNLOAD.spacing)
  }
  return packets.sort((a, b) => a.arrives - b.arrives)
}

/**
 * One link and those who want to leave by it. A packet that started to leave is never interrupted. With halves, each
 * line gets the same share of the link while both have someone waiting (fair queueing with a clock of its own).
 */
export function simulateQueue({ discipline, rate, calls, room }: QueueSettings): readonly QueuedPacket[] {
  const packets = arrivals(calls)
  const lines: [Waiting[], Waiting[]] = [[], []]
  /** Service promised so far, in bytes: to the packet that is leaving and to the last one of each line. */
  let served = 0
  const promised = [0, 0]

  const admit = (packet: Waiting) => {
    const line = discipline !== "single" && packet.traffic === "download" ? 1 : 0
    if (lines[line].length === room) return
    packet.tag = promised[line] = Math.max(served, promised[line]) + bytesOf(packet.traffic)
    lines[line].push(packet)
  }
  const take = () => {
    const [first, second] = lines
    const useSecond = first.length === 0 || (discipline === "halves" && second.length > 0 && second[0].tag < first[0].tag)
    return (useSecond ? second : first).shift()
  }

  let now = 0
  let coming = 0
  while (true) {
    if (lines.every((line) => line.length === 0)) {
      if (coming === packets.length) return packets
      now = Math.max(now, packets[coming].arrives)
    }
    while (coming < packets.length && packets[coming].arrives <= now) admit(packets[coming++])
    const next = take()
    if (!next) continue
    served = next.tag
    next.starts = now
    now += timeToLeave(next.traffic, rate)
    next.ends = now
  }
}

export const delayOf = ({ arrives, ends }: QueuedPacket) => (ends === null ? null : ends - arrives)

export function summarizeQueue(packets: readonly QueuedPacket[]) {
  const mine = packets.filter(({ traffic }) => traffic === "mine")
  const delays = mine.flatMap((packet) => delayOf(packet) ?? [])
  const waits = mine.flatMap(({ arrives, starts }) => (starts === null ? [] : starts - arrives))
  const downloaded = packets.filter(
    ({ traffic, ends }) => traffic === "download" && ends !== null && ends <= DOWNLOAD.to,
  ).length
  return {
    mine,
    /** Longest wait in line, in milliseconds. */
    wait: Math.max(0, ...waits),
    /** Between the slowest and the fastest packet, in milliseconds. */
    variation: delays.length === 0 ? 0 : Math.max(...delays) - Math.min(...delays),
    /** Percent of the voice that found the line full. */
    lost: ((mine.length - delays.length) / mine.length) * 100,
    /** What the download got while it lasted, in kb/s. */
    download: (downloaded * PACKET_BYTES.download * 8) / (DOWNLOAD.to - DOWNLOAD.from),
  }
}
export type QueueSummary = ReturnType<typeof summarizeQueue>

export const endOfQueue = (packets: readonly QueuedPacket[]) =>
  Math.max(PACKET_COUNT * PACKET_TIME, ...packets.map(({ ends }) => ends ?? 0)) + QUEUE_TRAVEL
