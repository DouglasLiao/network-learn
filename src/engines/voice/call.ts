import {
  CALLEE_FORMATS,
  CALLER_ADDRESS,
  CALLER_FORMATS,
  PHONE_PLACES,
  type CallParty,
  type CallTone,
  type FormatsId,
  type PhonePlace,
} from "@/constants/voice"

export type CallState = Readonly<{
  /** Where the phone of the callee is on, as known by the server. Null when it is off. */
  place: PhonePlace | null
  formats: FormatsId
  phase: "idle" | "ringing" | "talking"
  /** Format chosen for the call in progress. */
  codec: string | null
  /** Places where a call was already answered. */
  answeredAt: readonly PhonePlace[]
  /** How the latest call ended before its time. */
  failure: "unavailable" | "format" | "busy" | null
  /** Whether a call ever failed for lack of a common format. */
  missedFormat: boolean
}>

export const START: CallState = {
  place: "home",
  formats: "modern",
  phase: "idle",
  codec: null,
  answeredAt: [],
  failure: null,
  missedFormat: false,
}

/** What travels, from the invitation to the refusals. */
export type CallMessage =
  | "invite"
  | "trying"
  | "ringing"
  | "ok"
  | "ack"
  | "bye"
  | "cancel"
  | "register"
  | "unregister"
  | "unavailable"
  | "notAcceptable"
  | "busy"
  | "canceled"
/** What the message means at that point. */
export type CallNote =
  | "wantToTalk"
  | "lookedUp"
  | "searching"
  | "understood"
  | "refusalConfirmed"
  | "refusalRelayed"
  | "nobodyRegistered"
  | "noFormat"
  | "ringingHere"
  | "ringback"
  | "answered"
  | "addressesKnown"
  | "direct"
  | "cannotNow"
  | "goodbye"
  | "over"
  | "gaveUp"
  | "willTell"
  | "callerGaveUp"
  | "stoppedRinging"
  | "finalResponse"
  | "turningOff"
  | "moved"
  | "noted"
/** What the note mentions, when it mentions something. */
type NoteValues = { address?: string, codec?: string }

export type CallStep = {
  from: CallParty
  to: CallParty
  tone: CallTone
  message: CallMessage
  note: CallNote
  values: NoteValues
}
export type CallTurn = { state: CallState, steps: readonly CallStep[] }

const step = (
  from: CallParty,
  to: CallParty,
  tone: CallTone,
  message: CallMessage,
  note: CallNote,
  values: NoteValues = {},
): CallStep => ({ from, to, tone, message, note, values })

/** First format of the caller that the callee also knows. */
export const commonFormat = (id: FormatsId): string | null => {
  const known: readonly string[] = CALLEE_FORMATS.find((option) => option.id === id)?.formats ?? []
  return CALLER_FORMATS.find((format) => known.includes(format)) ?? null
}

/** A refusal goes back over the server, and each side confirms that it heard. */
const refusal = (message: CallMessage, note: CallNote): readonly CallStep[] => [
  step("beto", "sip", "refusal", message, note),
  step("sip", "beto", "ask", "ack", "refusalConfirmed"),
  step("sip", "ana", "refusal", message, "refusalRelayed"),
  step("ana", "sip", "ask", "ack", "understood"),
]

export function dial(state: CallState): CallTurn {
  if (state.phase !== "idle") return { state, steps: [] }
  const opening = [
    step("ana", "sip", "ask", "invite", "wantToTalk", { address: CALLER_ADDRESS }),
    step("sip", "ana", "answer", "trying", "searching"),
  ]
  if (state.place === null) {
    return {
      state: { ...state, failure: "unavailable" },
      steps: [
        ...opening,
        step("sip", "ana", "refusal", "unavailable", "nobodyRegistered"),
        step("ana", "sip", "ask", "ack", "understood"),
      ],
    }
  }
  const reaching = [...opening, step("sip", "beto", "ask", "invite", "lookedUp")]
  if (commonFormat(state.formats) === null) {
    return {
      state: { ...state, failure: "format", missedFormat: true },
      steps: [...reaching, ...refusal("notAcceptable", "noFormat")],
    }
  }
  return {
    state: { ...state, phase: "ringing", failure: null },
    steps: [
      ...reaching,
      step("beto", "sip", "answer", "ringing", "ringingHere"),
      step("sip", "ana", "answer", "ringing", "ringback"),
    ],
  }
}

export function answer(state: CallState): CallTurn {
  const codec = commonFormat(state.formats)
  if (state.phase !== "ringing" || state.place === null || codec === null) return { state, steps: [] }
  const { address } = PHONE_PLACES[state.place]
  return {
    state: { ...state, phase: "talking", codec, answeredAt: [...new Set([...state.answeredAt, state.place])] },
    steps: [
      step("beto", "sip", "answer", "ok", "answered", { codec, address }),
      step("sip", "ana", "answer", "ok", "addressesKnown"),
      step("ana", "beto", "ask", "ack", "direct"),
    ],
  }
}

export function refuse(state: CallState): CallTurn {
  if (state.phase !== "ringing") return { state, steps: [] }
  return {
    state: { ...state, phase: "idle", failure: "busy" },
    steps: refusal("busy", "cannotNow"),
  }
}

/** The caller gives up while it rings, or either of them ends the conversation. */
export function hangUp(state: CallState): CallTurn {
  if (state.phase === "talking") {
    return {
      state: { ...state, phase: "idle", codec: null },
      steps: [
        step("ana", "beto", "ask", "bye", "goodbye"),
        step("beto", "ana", "answer", "ok", "over"),
      ],
    }
  }
  if (state.phase === "ringing") {
    return {
      state: { ...state, phase: "idle" },
      steps: [
        step("ana", "sip", "ask", "cancel", "gaveUp"),
        step("sip", "ana", "answer", "ok", "willTell"),
        step("sip", "beto", "ask", "cancel", "callerGaveUp"),
        step("beto", "sip", "answer", "ok", "stoppedRinging"),
        ...refusal("canceled", "finalResponse"),
      ],
    }
  }
  return { state, steps: [] }
}

/** The phone of the callee goes on somewhere else, or off, and tells the server. */
export function move(state: CallState, place: PhonePlace | null): CallTurn {
  if (state.phase !== "idle" || place === state.place) return { state, steps: [] }
  return {
    state: { ...state, place, failure: null },
    steps: [
      place === null
        ? step("beto", "sip", "ask", "unregister", "turningOff")
        : step("beto", "sip", "ask", "register", "moved", { address: PHONE_PLACES[place].address }),
      step("sip", "beto", "answer", "ok", "noted"),
    ],
  }
}

export const withFormats = (state: CallState, formats: FormatsId): CallState =>
  state.phase === "idle" ? { ...state, formats, failure: null } : state
