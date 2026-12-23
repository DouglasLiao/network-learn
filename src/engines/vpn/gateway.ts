import {
  BURST,
  ORDER,
  REPLAY_WINDOW,
  type EveAction,
  type Protection,
  type SpyPlace,
  type SpyTone,
} from "@/constants/vpn"

/** One packet on the way. The number only exists with AH or ESP. */
export type SpyPacket = Readonly<{ number: number, text: string, altered: boolean }>

export type Refusal = "altered" | "repeated" | "late"

export type GatewayState = Readonly<{
  protection: Protection
  /** Number of the next packet to be sent. */
  next: number
  /** Numbers accepted by the gateway. */
  accepted: readonly number[]
  /** Latest packet that Eva copied, and the one that she keeps from arriving. */
  copied: SpyPacket | null
  held: SpyPacket | null
  /** What the server got, attacks included. */
  delivered: number
  /** Attacks that worked, and packets refused by the gateway. */
  fooled: number
  refused: number
  /** Why the latest packet was refused. Null if it was not. */
  refusal: Refusal | null
  /** Refusals so far, of any kind. */
  refusals: readonly Refusal[]
}>

export type SpyStep = Readonly<{ from: SpyPlace, to: SpyPlace, tone: SpyTone, text: string, detail: string }>
export type GatewayTurn = { state: GatewayState, steps: readonly SpyStep[] }

export const START: GatewayState = {
  protection: "none",
  next: 1,
  accepted: [],
  copied: null,
  held: null,
  delivered: 0,
  fooled: 0,
  refused: 0,
  refusal: null,
  refusals: [],
}

/** Another protection means other keys, and the count starts over. */
export const withProtection = (protection: Protection): GatewayState => ({ ...START, protection })

export const highestOf = ({ accepted }: Pick<GatewayState, "accepted">) => Math.max(0, ...accepted)

/** The checks of the receiver, in the order of ESP: first the number, which is cheap, then the integrity. */
export function check(state: GatewayState, { number, altered }: SpyPacket): Refusal | null {
  if (state.protection === "none") return null
  if (number <= highestOf(state) - REPLAY_WINDOW) return "late"
  if (state.accepted.includes(number)) return "repeated"
  return altered ? "altered" : null
}

const REASONS: Record<Refusal, { text: string, detail: string }> = {
  altered: {
    text: "Recusado: foi mexido",
    detail: "A conta de integridade não bate. Sem a chave, Eva não consegue refazê-la.",
  },
  repeated: { text: "Recusado: repetido", detail: "Este número já chegou uma vez. A cópia é perfeita, e não adianta." },
  late: {
    text: "Recusado: velho demais",
    detail: `O número ficou ${REPLAY_WINDOW} ou mais atrás do maior já recebido. O gateway não sabe mais se é repetido.`,
  },
}

const nameOf = ({ protection }: GatewayState, { number }: SpyPacket) =>
  protection === "none" ? "Pacote sem número" : `Pacote ${number}`

const toneOf = ({ protection }: GatewayState): SpyTone => (protection === "esp" ? "sealed" : "readable")

/** The packet reaches the gateway, which lets it in or not. */
function arrive(state: GatewayState, packet: SpyPacket, isAttack: boolean): GatewayTurn {
  const refusal = check(state, packet)
  if (refusal) {
    return {
      state: { ...state, refusal, refused: state.refused + 1, refusals: [...state.refusals, refusal] },
      steps: [{ from: "gateway", to: "gateway", tone: "lost", ...REASONS[refusal] }],
    }
  }
  return {
    state: {
      ...state,
      refusal: null,
      accepted: state.accepted.includes(packet.number) ? state.accepted : [...state.accepted, packet.number],
      delivered: state.delivered + 1,
      fooled: state.fooled + (isAttack ? 1 : 0),
    },
    steps: [
      {
        from: "gateway",
        to: "internal",
        tone: isAttack ? "attack" : "readable",
        text: `“${packet.text}”`,
        detail: isAttack ? "O servidor obedece. Nada no pacote dizia que não era para obedecer." : "O pacote passou em tudo o que o gateway confere.",
      },
    ],
  }
}

const READS: Record<Protection, string> = {
  none: "Eva lê tudo. O túnel sozinho só embrulha, não esconde.",
  ah: "Eva lê tudo. O AH garante quem enviou, mas não esconde nada.",
  esp: "Eva copia, mas só enxerga os endereços de fora, o número e bytes sem sentido.",
}

/** Sends one packet through the network where Eva is. */
export function send(state: GatewayState, action: EveAction): GatewayTurn {
  const packet: SpyPacket = { number: state.next, text: ORDER.original, altered: false }
  const sent = { ...state, next: state.next + 1, copied: packet, refusal: null }
  const passing: SpyStep = {
    from: "you",
    to: "eve",
    tone: toneOf(state),
    text: nameOf(state, packet),
    detail: READS[state.protection],
  }
  if (action === "hold" && !state.held) {
    return {
      state: { ...sent, held: packet },
      steps: [
        passing,
        {
          from: "eve",
          to: "eve",
          tone: "attack",
          text: `Segurou: ${nameOf(state, packet).toLowerCase()}`,
          detail: "O gateway nem fica sabendo. Só vai notar que falta um número.",
        },
      ],
    }
  }

  const alters = action === "alter"
  const arriving = alters ? { ...packet, altered: true, text: ORDER.altered } : packet
  const { state: after, steps } = arrive(sent, arriving, alters)
  return {
    state: after,
    steps: [
      passing,
      {
        from: "eve",
        to: "gateway",
        tone: alters ? "attack" : toneOf(state),
        text: alters ? "Mexeu no pacote" : "Segue adiante",
        detail: alters
          ? state.protection === "esp"
            ? "Sem conseguir ler, ela troca um byte às cegas."
            : "Ela troca 100 por 900."
          : "Eva só ficou com uma cópia.",
      },
      ...steps,
    ],
  }
}

/** Sends several packets that Eva does not touch, shown as one. */
export function sendBurst(state: GatewayState): GatewayTurn {
  const numbers = Array.from({ length: BURST }, (_, i) => state.next + i)
  const last = state.next + BURST - 1
  return {
    state: {
      ...state,
      next: last + 1,
      accepted: [...state.accepted, ...numbers],
      copied: { number: last, text: ORDER.original, altered: false },
      delivered: state.delivered + BURST,
      refusal: null,
    },
    steps: [
      {
        from: "you",
        to: "gateway",
        tone: toneOf(state),
        text: state.protection === "none" ? `${BURST} pacotes` : `Pacotes ${state.next} a ${last}`,
        detail: `Mais ${BURST} pacotes comuns. Todos entram, e a janela anda para a frente.`,
      },
    ],
  }
}

/** Eva sends the copy that she made of the latest packet. */
export function replay(state: GatewayState): GatewayTurn {
  if (!state.copied || state.copied === state.held) return { state, steps: [] }
  return sendFromEve(
    state,
    state.copied,
    "Repete a cópia",
    "Ela não precisa entender o pacote para mandá-lo de novo.",
    // Where numbers are checked, a copy only gets in if the original never did, and then it does no harm.
    state.protection === "none",
  )
}

/** Eva lets go of the packet that she was keeping. */
export function release(state: GatewayState): GatewayTurn {
  if (!state.held) return { state, steps: [] }
  return sendFromEve(
    { ...state, held: null },
    state.held,
    "Solta o pacote",
    "É o pacote original, sem nenhuma mudança. Só está atrasado.",
    false,
  )
}

function sendFromEve(state: GatewayState, packet: SpyPacket, text: string, detail: string, isAttack: boolean): GatewayTurn {
  const { state: after, steps } = arrive(state, packet, isAttack)
  return { state: after, steps: [{ from: "eve", to: "gateway", tone: "attack", text, detail }, ...steps] }
}
