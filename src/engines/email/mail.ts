import {
  QUEUE_LIMIT,
  RECIPIENT_DOMAIN,
  RECIPIENT_SERVER,
  RECIPIENTS,
  RETRY,
  SENDER,
  SENDER_SERVER,
  type MailPlace,
  type MailTone,
  type RecipientId,
} from "@/constants/email"

import type { PostStep, StepValues } from "./step"

/** A message that the server of the sender still has to deliver. */
export type Letter = Readonly<{
  id: number
  to: RecipientId
  /** Minute in which it was sent. */
  since: number
  attempts: number
  /** Minute of the next attempt. */
  next: number
}>

export type Delivery = Readonly<{ id: number, waited: number }>
export type Bounce = Readonly<{ id: number, to: RecipientId, reason: "unknown" | "expired" }>

export type MailState = Readonly<{
  /** Minutes since the start. */
  clock: number
  /** Whether the server of the recipient is up. */
  online: boolean
  sent: number
  queue: readonly Letter[]
  /** Mailbox of the recipient. */
  inbox: readonly Delivery[]
  /** Messages that came back to the sender. */
  returned: readonly Bounce[]
}>

export const START: MailState = { clock: 0, online: true, sent: 0, queue: [], inbox: [], returned: [] }

export type MailLine =
  | "handOver"
  | "queued"
  | "askMx"
  | "mx"
  | "noAnswer"
  | "greeting"
  | "ehlo"
  | "ehloOk"
  | "mailFrom"
  | "mailFromOk"
  | "rcptTo"
  | "rcptToOk"
  | "noMailbox"
  | "reset"
  | "resetOk"
  | "data"
  | "goAhead"
  | "message"
  | "stored"
  | "quit"
  | "bye"
  | "unknown"
  | "expired"
export type MailStep = PostStep<MailPlace, MailLine>

export type MailTurn = { state: MailState, steps: readonly MailStep[] }

export const recipientOf = (id: RecipientId) => RECIPIENTS.find((recipient) => recipient.id === id) ?? RECIPIENTS[0]
export const isQueueFull = ({ queue }: MailState) => queue.length >= QUEUE_LIMIT

/** Each wait doubles the one before, up to a limit. */
export const waitAfter = (attempts: number) => Math.min(RETRY.longest, RETRY.first * 2 ** (attempts - 1))

const ask = (line: MailLine, values?: StepValues): MailStep => ({ from: "outbox", to: "inbox", tone: "ask", line, values })
const answer = (line: MailLine, values?: StepValues, tone: MailTone = "answer"): MailStep => ({
  from: "inbox",
  to: "outbox",
  tone,
  line,
  values,
})

const LOOKUP: readonly MailStep[] = [
  {
    from: "outbox",
    to: "dns",
    tone: "ask",
    line: "askMx",
    values: { domain: RECIPIENT_DOMAIN },
  },
  {
    from: "dns",
    to: "outbox",
    tone: "answer",
    line: "mx",
    values: { server: RECIPIENT_SERVER },
  },
]

const NO_ANSWER = ask("noAnswer")

const bounceStep = (to: RecipientId, reason: Bounce["reason"]): MailStep => ({
  from: "outbox",
  to: "ana",
  tone: "error",
  line: reason,
  values: { address: recipientOf(to).address },
})

/** The conversation that delivers some letters over a single connection. */
function dialogue(letters: readonly Letter[]): readonly MailStep[] {
  return [
    answer("greeting", { server: RECIPIENT_SERVER }),
    ask("ehlo", { server: SENDER_SERVER }),
    answer("ehloOk"),
    ...letters.flatMap(({ to }) => {
      const { address, exists } = recipientOf(to)
      const envelope = [
        ask("mailFrom", { sender: SENDER }),
        answer("mailFromOk"),
        ask("rcptTo", { address }),
      ]
      if (!exists) return [...envelope, answer("noMailbox", undefined, "error"), ask("reset"), answer("resetOk")]
      return [
        ...envelope,
        answer("rcptToOk"),
        ask("data"),
        answer("goAhead"),
        ask("message"),
        answer("stored"),
      ]
    }),
    ask("quit"),
    answer("bye"),
  ]
}

const giveBack = (state: MailState, letter: Letter, reason: Bounce["reason"]): MailState => ({
  ...state,
  queue: state.queue.filter(({ id }) => id !== letter.id),
  returned: [...state.returned, { id: letter.id, to: letter.to, reason }],
})

/** Tries to deliver some letters at once, at a given minute. */
function attempt(state: MailState, letters: readonly Letter[], minute: number): MailTurn {
  if (!state.online) {
    const tried = new Set(letters.map(({ id }) => id))
    return {
      state: {
        ...state,
        queue: state.queue.map((letter) =>
          tried.has(letter.id)
            ? { ...letter, attempts: letter.attempts + 1, next: minute + waitAfter(letter.attempts + 1) }
            : letter,
        ),
      },
      steps: [...LOOKUP, { ...NO_ANSWER, tone: "error" }],
    }
  }

  const bounced = letters.filter(({ to }) => !recipientOf(to).exists)
  const after = letters.reduce<MailState>(
    (current, letter) =>
      recipientOf(letter.to).exists
        ? {
            ...current,
            queue: current.queue.filter(({ id }) => id !== letter.id),
            inbox: [...current.inbox, { id: letter.id, waited: minute - letter.since }],
          }
        : giveBack(current, letter, "unknown"),
    state,
  )
  return {
    state: after,
    steps: [...LOOKUP, ...dialogue(letters), ...bounced.map(({ to }) => bounceStep(to, "unknown"))],
  }
}

/** Hands a message to the server of the sender, which tries to deliver it right away. */
export function send(state: MailState, to: RecipientId): MailTurn {
  if (isQueueFull(state)) return { state, steps: [] }
  const letter: Letter = { id: state.sent + 1, to, since: state.clock, attempts: 0, next: state.clock }
  const { state: after, steps } = attempt(
    { ...state, sent: letter.id, queue: [...state.queue, letter] },
    [letter],
    state.clock,
  )
  return {
    state: after,
    steps: [
      {
        from: "ana",
        to: "outbox",
        tone: "ask",
        line: "handOver",
        values: { address: recipientOf(to).address },
      },
      {
        from: "outbox",
        to: "ana",
        tone: "answer",
        line: "queued",
      },
      ...steps,
    ],
  }
}

/** Lets time pass. Letters are tried again when their time comes, or given back when it runs out. */
export function wait(state: MailState, minutes: number): MailTurn {
  const end = state.clock + minutes
  let current: MailState = state
  let steps: readonly MailStep[] = []

  while (true) {
    const due = current.queue.filter(({ next, since }) => next <= Math.min(end, since + RETRY.giveUp))
    if (due.length === 0) break
    const minute = Math.min(...due.map(({ next }) => next))
    const turn = attempt(current, current.online ? due : due.filter(({ next }) => next === minute), minute)
    current = turn.state
    // Of many failures in a row, one is enough to tell the story.
    steps = turn.steps
  }

  for (const letter of current.queue.filter(({ since }) => since + RETRY.giveUp <= end)) {
    current = giveBack(current, letter, "expired")
    steps = [...steps, bounceStep(letter.to, "expired")]
  }
  return { state: { ...current, clock: end }, steps }
}

export const toggleServer = (state: MailState): MailState => ({ ...state, online: !state.online })
