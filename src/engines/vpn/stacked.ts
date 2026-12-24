import {
  STACK_ONE_WAY,
  STACK_RATE,
  STACK_RATIOS,
  STACK_SEED,
  STACK_SIZE,
  STACK_SPEED,
  type Carrier,
  type DownloadCount,
} from "@/constants/vpn"
import { createRandom } from "@/engines/random"

import { Agenda, TcpReceiver, TcpSender } from "./tcp"

export type StackSettings = Readonly<{
  /** What carries the tunnel. The downloads inside are always TCP. */
  carrier: Carrier
  /** Percent of the packets lost. */
  loss: number
  downloads: DownloadCount
}>

/** One crossing of the network. Moments are seconds since the start. */
export type Trip = Readonly<{ download: number, leaves: number, arrives: number, lost: boolean, again: boolean }>

/** One packet given to the tunnel. Moments are infinite until they come, if they ever do. */
export type Piece = {
  /** Position of the download that it belongs to. */
  readonly download: number
  /** Whether a download was sending that part again. */
  readonly again: boolean
  readonly written: number
  leaves: number
  arrives: number
  /** When it stops waiting for the ones before it. */
  freed: number
}

export type Run = Readonly<{
  pieces: readonly Readonly<Piece>[]
  trips: readonly Trip[]
  /** Moments in which each new part of a file was handed over, in order. */
  delivered: readonly number[]
  total: number
  /** Parts that crossed the whole tunnel more than once. */
  repeated: number
  /** Resends by the downloads, and by the tunnel, which only does it over TCP. */
  resentInside: number
  resentByTunnel: number
}>

/** Downloads some files through a tunnel, until all of them are complete. */
export function download({ carrier, loss, downloads }: StackSettings, seed = STACK_SEED): Run {
  const agenda = new Agenda()
  const random = createRandom(seed)
  const count = Number(downloads)
  const size = STACK_SIZE / count
  const pieces: Piece[] = []
  const trips: Trip[] = []
  const delivered: number[] = []
  let repeated = 0
  let resentInside = 0
  let resentByTunnel = 0
  let linkFree = 0

  /** Sends a packet over the network, one at a time and with a constant delay. */
  const cross = (piece: Piece, again: boolean, arrive: () => void) => {
    const leaves = Math.max(agenda.now, linkFree)
    linkFree = leaves + 1 / STACK_RATE
    const trip = {
      download: piece.download,
      leaves,
      arrives: leaves + STACK_ONE_WAY,
      lost: random() * 100 < loss,
      again: again || piece.again,
    }
    trips.push(trip)
    piece.leaves = Math.min(piece.leaves, leaves)
    if (trip.lost) return
    agenda.at(trip.arrives, () => {
      piece.arrives = Math.min(piece.arrives, agenda.now)
      arrive()
    })
  }
  const reply = (sender: TcpSender, ack: number) => agenda.at(agenda.now + STACK_ONE_WAY, () => sender.acknowledge(ack))

  /** The TCP of the tunnel: carries the packets of every download in a single line. */
  const line: { piece: Piece, arrive: () => void }[] = []
  const exit = new TcpReceiver<(typeof line)[number]>()
  const tunnel = new TcpSender(
    agenda,
    () => line.length,
    (seq, again) => {
      if (again) resentByTunnel++
      cross(line[seq].piece, again, () => {
        for (const { piece, arrive } of exit.receive(seq, line[seq]) ?? []) {
          piece.freed = agenda.now
          arrive()
        }
        reply(tunnel, exit.expected)
      })
    },
  )

  const senders = Array.from({ length: count }, (_, download) => {
    const file = new TcpReceiver<Piece>()
    const sender: TcpSender = new TcpSender(
      agenda,
      () => size,
      (seq, again) => {
        if (again) resentInside++
        const piece: Piece = {
          download,
          again,
          written: agenda.now,
          leaves: Infinity,
          arrives: Infinity,
          freed: Infinity,
        }
        pieces.push(piece)
        const arrive = () => {
          const freed = file.receive(seq, piece)
          if (freed === null) {
            repeated++
            piece.freed = agenda.now
          }
          for (const one of freed ?? []) {
            one.freed = agenda.now
            delivered.push(agenda.now)
          }
          reply(sender, file.expected)
        }
        if (carrier === "udp") cross(piece, false, arrive)
        else {
          line.push({ piece, arrive })
          tunnel.pump()
        }
      },
    )
    return sender
  })
  for (const sender of senders) sender.pump()
  agenda.runUntil(() => delivered.length === STACK_SIZE)

  return { pieces, trips, delivered, total: agenda.now, repeated, resentInside, resentByTunnel }
}

/** Parts delivered until a moment, in percent. */
export const deliveredAt = ({ delivered }: Pick<Run, "delivered">, now: number) =>
  ((delivered.findLastIndex((moment) => moment <= now) + 1) / STACK_SIZE) * 100

/** Finished run, as remembered to be compared. */
export type RunRecord = StackSettings & Readonly<{ id: number, run: Run }>

/** Latest run with the same network and the other tunnel. */
export const twinOf = ({ carrier, loss, downloads }: StackSettings, records: readonly RunRecord[]) =>
  records.findLast((other) => other.carrier !== carrier && other.loss === loss && other.downloads === downloads)

/** How much longer the tunnel over TCP took than the one over UDP, for every network where both were tried. */
const ratios = (records: readonly RunRecord[]) =>
  records.flatMap((record) => {
    const twin = record.carrier === "tcp" ? twinOf(record, records) : undefined
    return twin ? [record.run.total / twin.run.total] : []
  })
export const hasTie = (records: readonly RunRecord[]) => ratios(records).some((ratio) => ratio <= STACK_RATIOS.tie)
export const hasCollapse = (records: readonly RunRecord[]) => ratios(records).some((ratio) => ratio >= STACK_RATIOS.collapse)

/** Moment of the run being shown. */
export class StackClock {
  now = 0

  restart() {
    this.now = 0
  }

  /** Takes seconds of real time. */
  advance(elapsed: number) {
    this.now += elapsed * STACK_SPEED
  }
}
