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

/** What the card of the computer writes on the wire. */
export type Frame = Readonly<{ to: string, from: string, type: "ARP" | "IPv4", content: string }>
export type LanStep = Step<LanPlace> & Readonly<{ frame: Frame }>

export type Neighbor = Readonly<{ address: string, mac: string, learned: number }>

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
  const { address } = NEIGHBOR_TARGETS[target]
  const inside = isNeighbor(address)
  const hop = nextHopTo(address)
  const you = LAN_HOSTS.you
  const awake = OTHERS.filter((id) => id !== "tv" || state.tvOn)
  const owner = awake.find((id) => LAN_HOSTS[id].address === hop)
  const known = knownNeighbors(state).find((neighbor) => neighbor.address === hop)
  const steps: LanStep[] = []

  if (!known) {
    const question = (attempt: number): LanStep => ({
      title: attempt === 1 ? `Quem tem ${hop}?` : `Quem tem ${hop}? Tentativa ${attempt}`,
      detail: inside
        ? "O ping espera. A pergunta vai a todos da rede, porque ainda não se sabe quem é o dono."
        : `${address} é de outra rede. O ping vai pelo roteador, então a pergunta é pelo MAC dele.`,
      flights: awake.map((id) => ({ path: ["you", "switch", id], tone: "arp" })),
      frame: { to: BROADCAST_MAC, from: you.mac, type: "ARP", content: `Quem tem ${hop}?` },
    })
    if (!owner) {
      const last = question(ARP_ATTEMPTS)
      steps.push(...Array.from({ length: ARP_ATTEMPTS }, (_, i) => question(i + 1)), {
        ...last,
        title: "Ninguém respondeu",
        detail: "Sem MAC, não há como endereçar o quadro. O pedido de eco é descartado sem sair do computador.",
        flights: [],
      })
      return {
        state: record(wait(state, ARP_ATTEMPTS), { target, asked: true, result: "unreachable", time: null }),
        steps,
      }
    }
    steps.push(question(1), {
      title: `${hop} é meu`,
      detail: "Só o dono responde, e só a quem perguntou. Ele já anotou o seu MAC, que veio na pergunta.",
      flights: [{ path: [owner, "switch", "you"], tone: "arp" }],
      frame: { to: you.mac, from: LAN_HOSTS[owner].mac, type: "ARP", content: `${hop} está neste MAC` },
    })
  }

  const mac = known?.mac ?? (owner ? LAN_HOSTS[owner].mac : BROADCAST_MAC)
  const table = known ? state.table : [...knownNeighbors(state), { address: hop, mac, learned: state.now }]
  const asked = !known
  const request = { to: mac, from: you.mac, type: "IPv4", content: `Eco: ${you.address} → ${address}` } as const
  const finish = (result: LanPing["result"], time: number | null): LanTurn => ({
    state: record(wait({ ...state, table }, 1), { target, asked, result, time }),
    steps,
  })

  if (!owner) {
    steps.push({
      title: "O pedido sai, e ninguém recebe",
      detail: "A tabela ainda tem o MAC, então não há pergunta. O quadro vai, mas o aparelho está desligado.",
      flights: [{ path: ["you", "switch"], tone: "request", lost: true }],
      frame: request,
    })
    return finish("silence", null)
  }

  const { lan, outside } = NEIGHBOR_DELAYS
  const reply = { to: you.mac, from: mac, type: "IPv4", content: `Eco: ${address} → ${you.address}` } as const
  steps.push({
    title: asked ? "Agora o pedido pode sair" : "O MAC já estava na tabela",
    detail: inside
      ? "O MAC e o IP de destino são do mesmo aparelho."
      : "O MAC de destino é do roteador. O IP de destino é do site.",
    flights: [{ path: ["you", "switch", owner], tone: "request" }],
    frame: request,
  })
  if (target === "shop" || target === "blog") {
    const outer = { to: "do próximo roteador", from: "do roteador de casa" }
    steps.push(
      {
        title: "Outro quadro, mesmo pacote",
        detail: "O roteador tira o pacote do quadro e o põe em outro, com novos MACs. O seu MAC não sai de casa.",
        flights: [{ path: ["router", target], tone: "request" }],
        frame: { ...outer, type: "IPv4", content: request.content },
      },
      {
        title: "O site respondeu",
        detail: "A resposta volta para o seu IP e entra em casa pelo roteador.",
        flights: [{ path: [target, "router"], tone: "reply" }],
        frame: { to: outer.from, from: outer.to, type: "IPv4", content: reply.content },
      },
    )
  }
  steps.push({
    title: "A resposta chegou",
    detail: "O outro lado já sabia o seu MAC e não precisou perguntar.",
    flights: [{ path: [owner, "switch", "you"], tone: "reply" }],
    frame: reply,
  })
  return finish("answered", 2 * (lan * (asked ? 2 : 1) + (inside ? 0 : outside)))
}

const record = (state: LanState, result: LanPing): LanState => ({ ...state, pings: [...state.pings, result] })

/** What the pings so far have shown. */
export function findingsOf(pings: readonly LanPing[]) {
  const outside = ({ target }: LanPing) => !isNeighbor(NEIGHBOR_TARGETS[target].address)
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
