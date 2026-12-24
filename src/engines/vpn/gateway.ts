import {
  BURST,
  REPLAY_WINDOW,
  type EveAction,
  type Protection,
  type SpyPlace,
  type SpyTone,
} from "@/constants/vpn"

/** One packet on the way, with an order to the server that Eva may alter. The number only exists with AH or ESP. */
export type SpyPacket = Readonly<{ number: number, altered: boolean }>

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

/** What happens in a step. The lesson has a text for each. */
export type SpyEvent =
  | Refusal
  | "accepted"
  | "obeyed"
  | "readAnonymous"
  | "readNumbered"
  | "copiedSealed"
  | "heldAnonymous"
  | "heldNumbered"
  | "letThrough"
  | "alteredBlindly"
  | "alteredOrder"
  /** Several at once. The packet is the last one. */
  | "burstAnonymous"
  | "burstNumbered"
  | "replayed"
  | "released"

export type SpyStep = Readonly<{ id: SpyEvent, from: SpyPlace, to: SpyPlace, tone: SpyTone, packet: SpyPacket }>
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

const toneOf = ({ protection }: GatewayState): SpyTone => (protection === "esp" ? "sealed" : "readable")

/** The packet reaches the gateway, which lets it in or not. */
function arrive(state: GatewayState, packet: SpyPacket, isAttack: boolean): GatewayTurn {
  const refusal = check(state, packet)
  if (refusal) {
    return {
      state: { ...state, refusal, refused: state.refused + 1, refusals: [...state.refusals, refusal] },
      steps: [{ id: refusal, from: "gateway", to: "gateway", tone: "lost", packet }],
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
        id: isAttack ? "obeyed" : "accepted",
        from: "gateway",
        to: "internal",
        tone: isAttack ? "attack" : "readable",
        packet,
      },
    ],
  }
}

const PASSING = { none: "readAnonymous", ah: "readNumbered", esp: "copiedSealed" } as const satisfies Record<Protection, SpyEvent>

/** Sends one packet through the network where Eva is. */
export function send(state: GatewayState, action: EveAction): GatewayTurn {
  const packet: SpyPacket = { number: state.next, altered: false }
  const sent = { ...state, next: state.next + 1, copied: packet, refusal: null }
  const passing: SpyStep = { id: PASSING[state.protection], from: "you", to: "eve", tone: toneOf(state), packet }
  if (action === "hold" && !state.held) {
    const id = state.protection === "none" ? "heldAnonymous" : "heldNumbered"
    return {
      state: { ...sent, held: packet },
      steps: [passing, { id, from: "eve", to: "eve", tone: "attack", packet }],
    }
  }

  const alters = action === "alter"
  const arriving = { ...packet, altered: alters }
  const { state: after, steps } = arrive(sent, arriving, alters)
  return {
    state: after,
    steps: [
      passing,
      {
        id: !alters ? "letThrough" : state.protection === "esp" ? "alteredBlindly" : "alteredOrder",
        from: "eve",
        to: "gateway",
        tone: alters ? "attack" : toneOf(state),
        packet: arriving,
      },
      ...steps,
    ],
  }
}

/** Sends several packets that Eva does not touch, shown as one. */
export function sendBurst(state: GatewayState): GatewayTurn {
  const numbers = Array.from({ length: BURST }, (_, i) => state.next + i)
  const last: SpyPacket = { number: state.next + BURST - 1, altered: false }
  return {
    state: {
      ...state,
      next: last.number + 1,
      accepted: [...state.accepted, ...numbers],
      copied: last,
      delivered: state.delivered + BURST,
      refusal: null,
    },
    steps: [
      {
        id: state.protection === "none" ? "burstAnonymous" : "burstNumbered",
        from: "you",
        to: "gateway",
        tone: toneOf(state),
        packet: last,
      },
    ],
  }
}

/** Eva sends the copy that she made of the latest packet. */
export function replay(state: GatewayState): GatewayTurn {
  if (!state.copied || state.copied === state.held) return { state, steps: [] }
  // Where numbers are checked, a copy only gets in if the original never did, and then it does no harm.
  return sendFromEve(state, state.copied, "replayed", state.protection === "none")
}

/** Eva lets go of the packet that she was keeping. */
export function release(state: GatewayState): GatewayTurn {
  if (!state.held) return { state, steps: [] }
  return sendFromEve({ ...state, held: null }, state.held, "released", false)
}

function sendFromEve(state: GatewayState, packet: SpyPacket, id: SpyEvent, isAttack: boolean): GatewayTurn {
  const { state: after, steps } = arrive(state, packet, isAttack)
  return { state: after, steps: [{ id, from: "eve", to: "gateway", tone: "attack", packet }, ...steps] }
}
