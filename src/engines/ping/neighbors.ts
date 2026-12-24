import {
  ARP_ATTEMPTS,
  ARP_LIFETIME,
  BROADCAST_MAC,
  LAN_HOSTS,
  LAN_PREFIX,
  NEIGHBOR_DELAYS,
  NEIGHBOR_TARGETS,
  type LanHost,
  type LanPlace,
  type NeighborTarget,
} from "@/constants/ping"

import type { Step } from "./flight"

/** A MAC, or whose it is when the reader never gets to see it. */
export type MacAddress = `${string}:${string}` | "next-router" | "home-router"

/** What the frame carries, as told to the reader. */
export type FrameContent =
  | Readonly<{ id: "question" | "answer", address: string }>
  | Readonly<{ id: "echo", from: string, to: string }>

/** What the card of the computer writes on the wire. */
export type Frame = Readonly<{ to: MacAddress, from: MacAddress, type: "ARP" | "IPv4", content: FrameContent }>
export type LanStep = Step<
  LanPlace,
  "question" | "insists" | "nobody" | "owner" | "lost" | "leaves" | "known" | "relay" | "site" | "arrived",
  "everybody" | "router" | "nobody" | "owner" | "lost" | "neighbor" | "outside" | "relay" | "site" | "arrived"
> &
  Readonly<{ frame: Frame }>

export type Neighbor = Readonly<{ address: string, mac: MacAddress, learned: number }>

export type LanPing = Readonly<{
  target: NeighborTarget
  /** Whether the MAC had to be asked for. */
  asked: boolean
  /** Silence comes from the other side. Unreachable is what the very computer says, when ARP finds nobody. */
  result: "answered" | "silence" | "unreachable"
  /** Milliseconds until the answer. */
  time: number | null
}>

export type LanState = Readonly<{
  /** Seconds since the start. */
  now: number
  table: readonly Neighbor[]
  tvOn: boolean
  /** Oldest first. */
  pings: readonly LanPing[]
}>

export type LanTurn = { state: LanState, steps: readonly LanStep[] }

export const START: LanState = { now: 0, table: [], tvOn: true, pings: [] }

const toNumber = (address: string) => address.split(".").reduce((total, part) => total * 256 + Number(part), 0)
const networkOf = (address: string) => Math.floor(toNumber(address) / 2 ** (32 - LAN_PREFIX))

/** Whether an address belongs to the network of the house, so that frames reach it directly. */
export const isNeighbor = (address: string) => networkOf(address) === networkOf(LAN_HOSTS.you.address)

/** Address whose MAC goes in the frame: the target, or the router that leads to it. */
export const nextHopTo = (address: string) => (isNeighbor(address) ? address : LAN_HOSTS.router.address)

const isFresh = (now: number) => ({ learned }: Neighbor) => now - learned < ARP_LIFETIME

export const knownNeighbors = ({ table, now }: LanState) => table.filter(isFresh(now))

/** Lets time pass. Answers that got too old are forgotten. */
export function wait(state: LanState, seconds: number): LanState {
  const now = state.now + seconds
  return { ...state, now, table: state.table.filter(isFresh(now)) }
}

export const toggleTv = (state: LanState): LanState => ({ ...state, tvOn: !state.tvOn })

const OTHERS: readonly LanHost[] = ["phone", "tv", "router"]

/** Sends one echo request, asking for the MAC first if it is not known. */
export function ping(state: LanState, target: NeighborTarget): LanTurn {
  const address = NEIGHBOR_TARGETS[target]
  const inside = isNeighbor(address)
  const hop = nextHopTo(address)
  const you = LAN_HOSTS.you
  const awake = OTHERS.filter((id) => id !== "tv" || state.tvOn)
  const owner = awake.find((id) => LAN_HOSTS[id].address === hop)
  const known = knownNeighbors(state).find((neighbor) => neighbor.address === hop)
  const steps: LanStep[] = []

  if (!known) {
    const question = (attempt: number): LanStep => ({
      title: attempt === 1 ? "question" : "insists",
      detail: inside ? "everybody" : "router",
      values: { hop, attempt, address },
      flights: awake.map((id) => ({ path: ["you", "switch", id], tone: "arp" })),
      frame: { to: BROADCAST_MAC, from: you.mac, type: "ARP", content: { id: "question", address: hop } },
    })
    if (!owner) {
      const last = question(ARP_ATTEMPTS)
      steps.push(...Array.from({ length: ARP_ATTEMPTS }, (_, i) => question(i + 1)), {
        ...last,
        title: "nobody",
        detail: "nobody",
        flights: [],
      })
      return {
        state: record(wait(state, ARP_ATTEMPTS), { target, asked: true, result: "unreachable", time: null }),
        steps,
      }
    }
    steps.push(question(1), {
      title: "owner",
      detail: "owner",
      values: { hop },
      flights: [{ path: [owner, "switch", "you"], tone: "arp" }],
      frame: { to: you.mac, from: LAN_HOSTS[owner].mac, type: "ARP", content: { id: "answer", address: hop } },
    })
  }

  const mac = known?.mac ?? (owner ? LAN_HOSTS[owner].mac : BROADCAST_MAC)
  const table = known ? state.table : [...knownNeighbors(state), { address: hop, mac, learned: state.now }]
  const asked = !known
  const request: Frame = {
    to: mac,
    from: you.mac,
    type: "IPv4",
    content: { id: "echo", from: you.address, to: address },
  }
  const finish = (result: LanPing["result"], time: number | null): LanTurn => ({
    state: record(wait({ ...state, table }, 1), { target, asked, result, time }),
    steps,
  })

  if (!owner) {
    steps.push({
      title: "lost",
      detail: "lost",
      flights: [{ path: ["you", "switch"], tone: "request", lost: true }],
      frame: request,
    })
    return finish("silence", null)
  }

  const { lan, outside } = NEIGHBOR_DELAYS
  const reply: Frame = {
    to: you.mac,
    from: mac,
    type: "IPv4",
    content: { id: "echo", from: address, to: you.address },
  }
  steps.push({
    title: asked ? "leaves" : "known",
    detail: inside ? "neighbor" : "outside",
    flights: [{ path: ["you", "switch", owner], tone: "request" }],
    frame: request,
  })
  if (target === "shop" || target === "blog") {
    const [next, home] = ["next-router", "home-router"] as const
    steps.push(
      {
        title: "relay",
        detail: "relay",
        flights: [{ path: ["router", target], tone: "request" }],
        frame: { to: next, from: home, type: "IPv4", content: request.content },
      },
      {
        title: "site",
        detail: "site",
        flights: [{ path: [target, "router"], tone: "reply" }],
        frame: { to: home, from: next, type: "IPv4", content: reply.content },
      },
    )
  }
  steps.push({
    title: "arrived",
    detail: "arrived",
    flights: [{ path: [owner, "switch", "you"], tone: "reply" }],
    frame: reply,
  })
  return finish("answered", 2 * (lan * (asked ? 2 : 1) + (inside ? 0 : outside)))
}

const record = (state: LanState, result: LanPing): LanState => ({ ...state, pings: [...state.pings, result] })

/** What the pings so far have shown. */
export function findingsOf(pings: readonly LanPing[]) {
  const outside = ({ target }: LanPing) => !isNeighbor(NEIGHBOR_TARGETS[target])
  const answered = pings.filter(({ result }) => result === "answered")
  const toTv = pings.filter(({ target }) => target === "tv")
  return {
    /** A neighbor reached again without another question. */
    saved: answered.some((ping, i) => !ping.asked && !outside(ping) && answered.slice(0, i).some(({ target }) => target === ping.target)),
    /** The MAC of the router, asked for once, led to two sites. */
    shared: answered.some(
      (ping, i) =>
        outside(ping) && !ping.asked && answered.slice(0, i).some((other) => outside(other) && other.target !== ping.target),
    ),
    /** The same device, turned off, seen in both ways. */
    bothSilences: toTv.some(({ result }) => result === "silence") && toTv.some(({ result }) => result === "unreachable"),
  }
}
