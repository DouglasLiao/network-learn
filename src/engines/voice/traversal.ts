import {
  FIRST_DOOR,
  HELPER,
  INSIDE,
  OUTSIDE,
  type CalleeNetwork,
  type Offer,
  type PathPlace,
  type PathTone,
  type Talker,
} from "@/constants/voice"

/** Port that a router lent to the phone behind it, and who may send to it. */
export type Door = Readonly<{
  /** Address as seen from outside. */
  outside: string
  /** Destination that the door was opened for. Null when the same door serves all of them. */
  target: string | null
  /** Who already got a packet through this door, and may answer by it. */
  guests: readonly string[]
}>

export type PathState = Readonly<{
  network: CalleeNetwork
  offer: Offer
  /** Address that each one put in the call setup. Null before the call. */
  told: Readonly<Record<Talker, string>> | null
  doors: Readonly<Record<Talker, readonly Door[]>>
  /** Who already spoke, and whose voice reached the other side. */
  spoke: Readonly<Record<Talker, boolean>>
  reached: Readonly<Record<Talker, boolean>>
  /** Whether the address seen by STUN ever proved useless in both directions. */
  stunFailed: boolean
}>

/** What travels, or what became of it. */
export type PathMessage =
  | "invite"
  | "answer"
  | "askPlace"
  | "placeKept"
  | "askAddress"
  | "addressSeen"
  | "voiceTo"
  | "nowhere"
  | "toRelay"
  | "fromRelay"
  | "entered"
  | "leavesFrom"
  | "blocked"
/** Why it happened. */
export type PathNote =
  | "ownAddress"
  | "otherAddress"
  | "opensOutward"
  | "sameDoor"
  | "lendsDoor"
  | "seenByWorld"
  | "asInvited"
  | "privateOnly"
  | "leavesOpen"
  | "knowOnlyServer"
  | "knownReply"
  | "relayCost"
  | "straightTo"
  | "heardByAna"
  | "heardByBeto"
  | "strangerToAna"
  | "strangerToBeto"
  | "doorClosed"
/** Where a packet comes from, or where it goes to, when the texts mention it. */
type PathValues = Readonly<{ source?: string, target?: string }>

export type PathStep = Readonly<{
  from: PathPlace
  to: PathPlace
  tone: PathTone
  message: PathMessage
  note: PathNote
  values: PathValues
}>
export type PathTurn = { state: PathState, steps: readonly PathStep[] }

const NOBODY = { ana: false, beto: false }

export const START: PathState = {
  network: "common",
  offer: "own",
  told: null,
  doors: { ana: [], beto: [] },
  spoke: NOBODY,
  reached: NOBODY,
  stunFailed: false,
}

const ROUTERS = { ana: "routerA", beto: "routerB" } as const
const HEARD = { ana: "heardByAna", beto: "heardByBeto" } as const
const STRANGER = { ana: "strangerToAna", beto: "strangerToBeto" } as const
export const otherOf = (who: Talker): Talker => (who === "ana" ? "beto" : "ana")

/** Your own router is always an ordinary one. */
const networkOf = (state: PathState, who: Talker): CalleeNetwork => (who === "ana" ? "common" : state.network)

/** Another network or another kind of address asks for another call. */
export const arrange = (state: PathState, change: Partial<Pick<PathState, "network" | "offer">>): PathState => ({
  ...START,
  network: state.network,
  offer: state.offer,
  stunFailed: state.stunFailed,
  ...change,
})

/** A packet that goes out opens a door, or a door that was open lets one more guest answer. */
export function goOut(state: PathState, who: Talker, target: string): { state: PathState, from: string } {
  const network = networkOf(state, who)
  if (network === "public") return { state, from: `${OUTSIDE[who]}:40000` }
  const doors = state.doors[who]
  const wanted = network === "strict" ? target : null
  const door = doors.find((open) => open.target === wanted) ?? {
    outside: `${OUTSIDE[who]}:${FIRST_DOOR[who] + doors.length}`,
    target: wanted,
    guests: [],
  }
  const opened = { ...door, guests: [...new Set([...door.guests, target])] }
  const others = doors.filter(({ target }) => target !== wanted)
  return { state: { ...state, doors: { ...state.doors, [who]: [...others, opened] } }, from: door.outside }
}

/** A NAT only lets in the answer of someone that the phone already sent something to, by the same door. */
export const comesIn = (state: PathState, who: Talker, to: string, from: string) =>
  networkOf(state, who) === "public" || state.doors[who].some(({ outside, guests }) => outside === to && guests.includes(from))

const isPrivate = (address: string) => address.startsWith("192.168.")

const step = (
  from: PathPlace,
  to: PathPlace,
  tone: PathTone,
  message: PathMessage,
  note: PathNote,
  values: PathValues = {},
): PathStep => ({ from, to, tone, message, note, values })

/** Each phone finds out which address to give, and the call setup takes it to the other one. */
export function call(state: PathState): PathTurn {
  if (state.told) return { state, steps: [] }
  const { offer } = state
  if (offer === "own") {
    const beto = state.network === "public" ? `${OUTSIDE.beto}:40000` : INSIDE.beto
    return {
      state: { ...state, told: { ana: INSIDE.ana, beto } },
      steps: [
        step("ana", "server", "setup", "invite", "ownAddress", { target: INSIDE.ana }),
        step("server", "ana", "setup", "answer", "otherAddress", { target: beto }),
      ],
    }
  }
  const ana = goOut(state, "ana", HELPER)
  const beto = goOut(ana.state, "beto", HELPER)
  const told = offer === "relay" ? { ana: HELPER, beto: HELPER } : { ana: ana.from, beto: beto.from }
  const ask = (who: Talker, seen: string) =>
    offer === "relay"
      ? [
          step(who, "server", "setup", "askPlace", "opensOutward"),
          step("server", who, "setup", "placeKept", "sameDoor"),
        ]
      : [
          step(who, "server", "setup", "askAddress", "lendsDoor"),
          step("server", who, "setup", "addressSeen", "seenByWorld", { source: seen }),
        ]
  return { state: { ...beto.state, told }, steps: [...ask("ana", ana.from), ...ask("beto", beto.from)] }
}

/** One packet of voice, from one phone to the address that the other one gave. */
export function speak(state: PathState, who: Talker): PathTurn {
  if (!state.told) return { state, steps: [] }
  const other = otherOf(who)
  const [near, far] = [ROUTERS[who], ROUTERS[other]]
  const target = state.told[other]
  const spoke = { ...state.spoke, [who]: true }
  const arrived = (after: PathState): PathState => ({ ...after, spoke, reached: { ...state.reached, [who]: true } })

  if (isPrivate(target)) {
    return {
      state: { ...state, spoke },
      steps: [
        step(who, near, "voice", "voiceTo", "asInvited", { target }),
        step(near, near, "blocked", "nowhere", "privateOnly"),
      ],
    }
  }

  const { state: after, from } = goOut(state, who, target)
  const leaving = step(who, near, "voice", "voiceTo", "leavesOpen", { target })
  if (state.offer === "relay") {
    return {
      state: arrived(after),
      steps: [
        leaving,
        step(near, "server", "voice", "toRelay", "knowOnlyServer"),
        step("server", far, "voice", "fromRelay", "knownReply"),
        step(far, other, "voice", "entered", "relayCost"),
      ],
    }
  }

  const crossing = step(near, far, "voice", "leavesFrom", "straightTo", { source: from, target })
  if (comesIn(after, other, target, from)) {
    return {
      state: arrived(after),
      steps: [leaving, crossing, step(far, other, "voice", "entered", HEARD[other])],
    }
  }
  const failed = state.offer === "stun" && spoke.ana && spoke.beto && !state.reached.ana && !state.reached.beto && state.network === "strict"
  const reason = after.doors[other].some(({ outside }) => outside === target) ? STRANGER[other] : "doorClosed"
  return {
    state: { ...after, spoke, stunFailed: state.stunFailed || failed },
    steps: [leaving, crossing, step(far, far, "blocked", "blocked", reason, { source: from })],
  }
}

/** Whether the voice of the other one would get in now. */
export function isOpen(state: PathState, who: Talker) {
  if (networkOf(state, who) === "public") return true
  if (!state.told || isPrivate(state.told[who])) return false
  return speak(state, otherOf(who)).state.reached[otherOf(who)]
}
