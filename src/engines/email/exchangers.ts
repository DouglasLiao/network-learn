import {
  EXCHANGERS,
  RECIPIENT_DOMAIN,
  ROUTE_SEED,
  type ExchangerId,
  type ListedId,
  type Preference,
  type RoutePlace,
} from "@/constants/email"
import { createRandom } from "@/engines/random"

import type { PostStep, StepValues } from "./step"

export type RouteDelivery = Readonly<{
  host: ExchangerId
  /** Whether a better one failed before. */
  fallback: boolean
  /** Whether it was drawn among servers of the same preference. */
  drawn: boolean
}>

export type RouteState = Readonly<{
  /** Whether the domain has its MX records. */
  published: boolean
  preference: Readonly<Record<ListedId, Preference>>
  up: Readonly<Record<ExchangerId, boolean>>
  /** The cable between the provider and the router of the shop. */
  cable: boolean
  /** Letters that wait at the server of the sender. */
  queue: number
  delivered: readonly RouteDelivery[]
  droppedPackets: number
  /** Letters tried so far, which move the draws along. */
  tries: number
}>

export type RouteLine =
  | "askMx"
  | "mx"
  | "noMx"
  | "askAddress"
  | "address"
  | "knock"
  | "lost"
  | "delivery"
export type RouteStep = PostStep<RoutePlace, RouteLine>
export type RouteTurn = { state: RouteState, steps: readonly RouteStep[] }

export const START: RouteState = {
  published: true,
  preference: { main: 10, backup: 20 },
  up: { main: true, backup: true, site: true },
  cable: true,
  queue: 0,
  delivered: [],
  droppedPackets: 0,
  tries: 0,
}

/** Whether the listed servers share the same preference. */
const isTied = ({ published, preference }: RouteState) => published && preference.main === preference.backup

/** Servers to try, the best one first. A tie is settled by a draw, as RFC 5321 asks. */
export function candidates(state: RouteState, luck: number): readonly ExchangerId[] {
  const { published, preference } = state
  // Without MX records, the domain itself is the server. With them, it is never tried.
  if (!published) return ["site"]
  const order = preference.main - preference.backup || (luck < 0.5 ? -1 : 1)
  return order < 0 ? ["main", "backup"] : ["backup", "main"]
}

/** Routers up to a server. The backup is in another network, before the shop. */
const wayTo = (host: ExchangerId): readonly RoutePlace[] => (host === "backup" ? ["near"] : ["near", "far"])

/** Router that throws the packets for this server away, if any. */
export function dropperOf({ up, cable }: RouteState, host: ExchangerId): RoutePlace | null {
  const way = wayTo(host)
  if (!cable && way.includes("far")) return "near"
  return up[host] ? null : way[way.length - 1]
}

const ask = (line: RouteLine, values?: StepValues): RouteStep => ({ from: "outbox", to: "dns", tone: "ask", line, values, packet: true })
const answer = (line: RouteLine, values?: StepValues): RouteStep => ({ from: "dns", to: "outbox", tone: "answer", line, values, packet: true })

function lookup({ published, preference }: RouteState): readonly RouteStep[] {
  const question = ask("askMx", { domain: RECIPIENT_DOMAIN })
  if (!published) {
    const { address } = EXCHANGERS.site
    return [question, answer("noMx"), ask("askAddress", { domain: RECIPIENT_DOMAIN }), answer("address", { address })]
  }
  const records = (["main", "backup"] satisfies ListedId[])
    .sort((a, b) => preference[a] - preference[b])
    .map((id) => `${preference[id]} ${EXCHANGERS[id].short}`)
  return [question, answer("mx", { records: records.join(", ") })]
}

function knock(state: RouteState, host: ExchangerId): RouteStep {
  const { address, short } = EXCHANGERS[host]
  const lostAt = dropperOf(state, host)
  return {
    from: "outbox",
    to: host,
    via: wayTo(host),
    tone: lostAt ? "error" : "ask",
    line: lostAt ? "lost" : "knock",
    values: { address, host: short },
    lostAt: lostAt ?? undefined,
    packet: true,
  }
}

/** Sends some new letters along with the ones in the queue. */
export function deliver(state: RouteState, fresh: number): RouteTurn {
  const count = state.queue + fresh
  if (count === 0) return { state, steps: [] }

  const steps = [...lookup(state)]
  const delivered: RouteDelivery[] = []
  // What was learned about a server serves the rest of the queue.
  const answers = new Map<ExchangerId, boolean>()
  const answersTo = (host: ExchangerId) => {
    const known = answers.get(host)
    if (known !== undefined) return known
    const reached = dropperOf(state, host) === null
    answers.set(host, reached)
    steps.push(knock(state, host))
    return reached
  }

  for (let i = 0; i < count; i++) {
    const options = candidates(state, createRandom(ROUTE_SEED + state.tries + i)())
    const host = options.find(answersTo)
    if (!host) continue
    const fallback = host !== options[0]
    delivered.push({ host, fallback, drawn: isTied(state) && !fallback })
    steps.push({
      from: "outbox",
      to: host,
      tone: "ask",
      line: "delivery",
      values: { host: EXCHANGERS[host].short },
    })
  }

  return {
    state: {
      ...state,
      queue: count - delivered.length,
      delivered: [...state.delivered, ...delivered],
      droppedPackets: state.droppedPackets + [...answers.values()].filter((reached) => !reached).length,
      tries: state.tries + count,
    },
    steps,
  }
}
