import {
  CALLEE,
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

export type CallStep = { from: CallParty, to: CallParty, tone: CallTone, text: string, detail: string }
export type CallTurn = { state: CallState, steps: readonly CallStep[] }

const step = (from: CallParty, to: CallParty, tone: CallTone, text: string, detail: string): CallStep => ({
  from,
  to,
  tone,
  text,
  detail,
})

/** First format of the caller that the callee also knows. */
export const commonFormat = (id: FormatsId): string | null => {
  const known: readonly string[] = CALLEE_FORMATS.find((option) => option.id === id)?.formats ?? []
  return CALLER_FORMATS.find((format) => known.includes(format)) ?? null
}

const invite = (from: CallParty, to: CallParty) =>
  step(
    from,
    to,
    "ask",
    `INVITE sip:${CALLEE}`,
    from === "ana"
      ? `Quero falar com o Beto. Aceito ${CALLER_FORMATS.join(" ou ")}, e a voz deve vir para ${CALLER_ADDRESS}.`
      : "O servidor olha no registro onde o Beto está e leva o convite até lá.",
  )

/** A refusal goes back over the server, and each side confirms that it heard. */
const refusal = (text: string, detail: string): readonly CallStep[] => [
  step("beto", "sip", "refusal", text, detail),
  step("sip", "beto", "ask", "ACK", "Entendido. O convite está encerrado deste lado."),
  step("sip", "ana", "refusal", text, "O servidor repassa a recusa."),
  step("ana", "sip", "ask", "ACK", "Entendido."),
]

export function dial(state: CallState): CallTurn {
  if (state.phase !== "idle") return { state, steps: [] }
  const opening = [
    invite("ana", "sip"),
    step("sip", "ana", "answer", "100 Trying", "Recebi. Não precisa repetir, estou procurando."),
  ]
  if (state.place === null) {
    return {
      state: { ...state, failure: "unavailable" },
      steps: [
        ...opening,
        step("sip", "ana", "refusal", "480 Indisponível", "O registro não tem nenhum telefone ligado para o Beto."),
        step("ana", "sip", "ask", "ACK", "Entendido."),
      ],
    }
  }
  const reaching = [...opening, invite("sip", "beto")]
  if (commonFormat(state.formats) === null) {
    return {
      state: { ...state, failure: "format", missedFormat: true },
      steps: [...reaching, ...refusal("488 Não aceitável", "O telefone não conhece nenhum dos formatos. Nem chega a tocar.")],
    }
  }
  return {
    state: { ...state, phase: "ringing", failure: null },
    steps: [
      ...reaching,
      step("beto", "sip", "answer", "180 Ringing", "Está tocando aqui."),
      step("sip", "ana", "answer", "180 Ringing", "É por causa desta mensagem que você ouve o tom de chamada."),
    ],
  }
}

export function answer(state: CallState): CallTurn {
  if (state.phase !== "ringing" || state.place === null) return { state, steps: [] }
  const codec = commonFormat(state.formats)
  const { address } = PHONE_PLACES[state.place]
  return {
    state: { ...state, phase: "talking", codec, answeredAt: [...new Set([...state.answeredAt, state.place])] },
    steps: [
      step("beto", "sip", "answer", "200 OK", `Atendi. Vamos de ${codec}, e a voz deve vir para ${address}.`),
      step("sip", "ana", "answer", "200 OK", "Agora os dois sabem o endereço um do outro."),
      step("ana", "beto", "ask", "ACK", "Vai direto, sem passar pelo servidor. A voz fará o mesmo."),
    ],
  }
}

export function refuse(state: CallState): CallTurn {
  if (state.phase !== "ringing") return { state, steps: [] }
  return {
    state: { ...state, phase: "idle", failure: "busy" },
    steps: refusal("486 Ocupado", "Agora não posso."),
  }
}

/** The caller gives up while it rings, or either of them ends the conversation. */
export function hangUp(state: CallState): CallTurn {
  if (state.phase === "talking") {
    return {
      state: { ...state, phase: "idle", codec: null },
      steps: [
        step("ana", "beto", "ask", "BYE", "Tchau. Também vai direto."),
        step("beto", "ana", "answer", "200 OK", "A ligação acabou, e a voz para dos dois lados."),
      ],
    }
  }
  if (state.phase === "ringing") {
    return {
      state: { ...state, phase: "idle" },
      steps: [
        step("ana", "sip", "ask", "CANCEL", "Desisti. Pode parar de tocar."),
        step("sip", "ana", "answer", "200 OK", "Vou avisar."),
        step("sip", "beto", "ask", "CANCEL", "Quem ligava desistiu."),
        step("beto", "sip", "answer", "200 OK", "Parei de tocar."),
        ...refusal("487 Cancelado", "É a resposta final ao convite, que ainda estava em aberto."),
      ],
    }
  }
  return { state, steps: [] }
}

/** The phone of the callee goes on somewhere else, or off, and tells the server. */
export function move(state: CallState, place: PhonePlace | null): CallTurn {
  if (state.phase !== "idle" || place === state.place) return { state, steps: [] }
  const detail =
    place === null
      ? "O telefone avisa que vai desligar. O servidor apaga o registro."
      : `O Beto agora atende em ${PHONE_PLACES[place].address}. O nome dele continua o mesmo.`
  return {
    state: { ...state, place, failure: null },
    steps: [
      step("beto", "sip", "ask", place === null ? "REGISTER, prazo 0" : "REGISTER", detail),
      step("sip", "beto", "answer", "200 OK", "Anotado."),
    ],
  }
}

export const withFormats = (state: CallState, formats: FormatsId): CallState =>
  state.phase === "idle" ? { ...state, formats, failure: null } : state
