import { HOPS, RETRY, type CutZone, type HopIndex, type RelayPlace } from "@/constants/email"

import type { PostStep } from "./step"

/** Everything said over one connection. The greetings and the envelope are shortened. */
export const LINES = [
  { by: "client", id: "open" },
  { by: "server", id: "ready" },
  { by: "client", id: "envelope" },
  { by: "server", id: "envelopeOk" },
  { by: "client", id: "data" },
  { by: "server", id: "goAhead" },
  { by: "client", id: "firstPart" },
  { by: "client", id: "secondPart" },
  { by: "client", id: "finalDot" },
  { by: "server", id: "stored" },
  { by: "client", id: "quit" },
  { by: "server", id: "bye" },
] as const satisfies readonly { by: "client" | "server", id: string }[]
export type RelayLine = (typeof LINES)[number]["id"]
const FINAL_DOT = 8
const ACCEPTED = 9

export type RelayState = Readonly<{
  /** Whole copies at each place. A sender keeps its own until it hears that the next one has it. */
  copies: Readonly<Record<RelayPlace, number>>
  /** The connection in use, and how many of its lines have arrived. */
  open: Readonly<{ hop: HopIndex, heard: number }> | null
  /** Where the latest connection was cut, until another one opens. */
  broken: Readonly<{ hop: HopIndex, zone: CutZone }> | null
  /** Stretches whose sender failed and waits to try again. */
  waiting: readonly HopIndex[]
  cuts: Readonly<Record<CutZone, number>>
  connections: number
  minutes: number
  log: readonly RelayStep[]
}>

/** `before` is how things were when the line set off. */
export type RelayStep = PostStep<RelayPlace, RelayLine> & { before: RelayState }
export type RelayTurn = { state: RelayState, steps: readonly RelayStep[] }

export const START: RelayState = {
  copies: { ana: 1, outbox: 0, inbox: 0 },
  open: null,
  broken: null,
  waiting: [],
  cuts: { early: 0, gap: 0, late: 0 },
  connections: 0,
  minutes: 0,
  log: [],
}

export const zoneAt = (heard: number): CutZone => (heard <= FINAL_DOT ? "early" : heard <= ACCEPTED ? "gap" : "late")

/** Next stretch to be crossed: the ones with no failure go first, and among them the one closest to the end. */
export function nextHop({ copies, waiting }: RelayState): HopIndex | null {
  const pending = ([1, 0] as const).filter((hop) => copies[HOPS[hop].from] > 0)
  return pending.find((hop) => !waiting.includes(hop)) ?? pending[0] ?? null
}

export const isDelivered = (state: RelayState) => state.open === null && nextHop(state) === null

const change = (copies: RelayState["copies"], place: RelayPlace, by: number) => ({ ...copies, [place]: copies[place] + by })

/** Opens a connection. After a failure, the sender lets some time go by first. */
function connect(state: RelayState): RelayState {
  const hop = nextHop(state)
  if (hop === null) return state
  const waited = state.waiting.includes(hop)
  return {
    ...state,
    open: { hop, heard: 0 },
    broken: null,
    waiting: waited ? [] : state.waiting,
    connections: state.connections + 1,
    minutes: state.minutes + (waited ? RETRY.first : 0),
  }
}

/** One more line arrives, over the open connection or a new one. */
export function advance(state: RelayState): RelayTurn {
  const before = state.open ? state : connect(state)
  if (!before.open) return { state, steps: [] }

  const { hop, heard } = before.open
  const { from, to } = HOPS[hop]
  const { by, id } = LINES[heard]
  const [speaker, listener] = by === "client" ? [from, to] : [to, from]
  const step: RelayStep = { from: speaker, to: listener, tone: by === "client" ? "ask" : "answer", line: id, before }

  const copies =
    heard === FINAL_DOT ? change(before.copies, to, 1) : heard === ACCEPTED ? change(before.copies, from, -1) : before.copies
  return {
    state: {
      ...before,
      copies,
      open: heard + 1 < LINES.length ? { hop, heard: heard + 1 } : null,
      log: [...before.log, step],
    },
    steps: [step],
  }
}

/** Every line left until the connection closes. */
export function follow(state: RelayState): RelayTurn {
  let turn = advance(state)
  while (turn.state.open) {
    const next = advance(turn.state)
    turn = { state: next.state, steps: [...turn.steps, ...next.steps] }
  }
  return turn
}

/** The connection fails, along with the line on its way. The one who sends only trusts what it has heard. */
export function cut(state: RelayState): RelayState {
  if (!state.open) return state
  const { hop, heard } = state.open
  const zone = zoneAt(heard)
  return {
    ...state,
    open: null,
    broken: { hop, zone },
    waiting: zone === "late" ? state.waiting : [...state.waiting, hop],
    cuts: { ...state.cuts, [zone]: state.cuts[zone] + 1 },
  }
}
