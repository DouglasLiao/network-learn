import { HOPS, RETRY, type CutZone, type HopIndex, type RelayPlace } from "@/constants/email"

import type { PostStep } from "./step"

type Line = { by: "client" | "server", text: string, detail: string }

/** Everything said over one connection. The greetings and the envelope are shortened. */
export const LINES: readonly Line[] = [
  { by: "client", text: "Abrir a conexão TCP", detail: "SYN, SYN-ACK e ACK. Esta conexão só liga estes dois computadores." },
  { by: "server", text: "220 Pronto", detail: "Agora começa o SMTP, dentro da conexão." },
  { by: "client", text: "MAIL FROM e RCPT TO", detail: "O envelope: quem envia e quem recebe. São dois comandos, juntos aqui." },
  { by: "server", text: "250 OK", detail: "Envelope aceito. A mensagem ainda nem saiu." },
  { by: "client", text: "DATA", detail: "Pede licença para mandar a mensagem." },
  { by: "server", text: "354 Pode mandar", detail: "Quem recebe vai juntar as partes até ler o ponto final." },
  { by: "client", text: "Mensagem, parte 1 de 2", detail: "Metade de uma mensagem não serve para nada. Se cair agora, vai para o lixo." },
  { by: "client", text: "Mensagem, parte 2 de 2", detail: "Está quase toda lá, mas sem o ponto final ela não vale." },
  { by: "client", text: ". (ponto final)", detail: "Quem recebe já guardou a mensagem. Quem envia ainda não sabe disso." },
  { by: "server", text: "250 Guardada", detail: "Agora os dois sabem. Quem enviou pode esquecer a mensagem." },
  { by: "client", text: "QUIT", detail: "Nada mais a dizer. A mensagem já trocou de mãos." },
  { by: "server", text: "221 Até logo", detail: "A conexão se fecha. Ela só servia para este trecho." },
]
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
export type RelayStep = PostStep<RelayPlace> & { before: RelayState }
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
  const { by, text, detail } = LINES[heard]
  const [speaker, listener] = by === "client" ? [from, to] : [to, from]
  const step: RelayStep = { from: speaker, to: listener, tone: by === "client" ? "ask" : "answer", text, detail, before }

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
