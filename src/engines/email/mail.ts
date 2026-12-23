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

/** One line of a conversation, or a message handed over. */
export type MailStep = { from: MailPlace, to: MailPlace, tone: MailTone, text: string, detail: string }

export type MailTurn = { state: MailState, steps: readonly MailStep[] }

export const recipientOf = (id: RecipientId) => RECIPIENTS.find((recipient) => recipient.id === id) ?? RECIPIENTS[0]
export const isQueueFull = ({ queue }: MailState) => queue.length >= QUEUE_LIMIT

/** Each wait doubles the one before, up to a limit. */
export const waitAfter = (attempts: number) => Math.min(RETRY.longest, RETRY.first * 2 ** (attempts - 1))

const ask = (text: string, detail: string): MailStep => ({ from: "outbox", to: "inbox", tone: "ask", text, detail })
const answer = (text: string, detail: string, tone: MailTone = "answer"): MailStep => ({
  from: "inbox",
  to: "outbox",
  tone,
  text,
  detail,
})

const LOOKUP: readonly MailStep[] = [
  {
    from: "outbox",
    to: "dns",
    tone: "ask",
    text: `MX de ${RECIPIENT_DOMAIN}?`,
    detail: "O registro MX diz qual servidor recebe os e-mails de um domínio.",
  },
  {
    from: "dns",
    to: "outbox",
    tone: "answer",
    text: `10 ${RECIPIENT_SERVER}`,
    detail: "O 10 é a prioridade. Com vários servidores, tenta-se primeiro o de menor número.",
  },
]

const NO_ANSWER = ask("Conectar à porta 25", "Ninguém atende. A mensagem fica na fila, e o servidor vai tentar de novo.")

const bounceStep = (to: RecipientId, reason: Bounce["reason"]): MailStep => ({
  from: "outbox",
  to: "ana",
  tone: "error",
  text: "Mensagem não entregue",
  detail:
    reason === "unknown"
      ? `Seu servidor avisa: ${recipientOf(to).address} não existe. Tentar de novo não adiantaria.`
      : `Seu servidor avisa: foram cinco dias de tentativas para ${recipientOf(to).address}. Ele desistiu.`,
})

/** The conversation that delivers some letters over a single connection. */
function dialogue(letters: readonly Letter[]): readonly MailStep[] {
  return [
    answer(`220 ${RECIPIENT_SERVER}`, "No SMTP, quem fala primeiro é o servidor. O 220 quer dizer: pode começar."),
    ask(`EHLO ${SENDER_SERVER}`, "Quem envia se apresenta."),
    answer("250 OK", "Todo código que começa com 2 é um sim."),
    ...letters.flatMap(({ to }) => {
      const { address, exists } = recipientOf(to)
      const envelope = [
        ask(`MAIL FROM:<${SENDER}>`, "O remetente do envelope. É para ele que uma devolução iria."),
        answer("250 OK", "Aceito. O SMTP, sozinho, não confere se é verdade."),
        ask(`RCPT TO:<${address}>`, "O destinatário do envelope."),
      ]
      if (!exists) {
        return [...envelope, answer("550 Caixa inexistente", "O 5 no começo é um não definitivo.", "error"), ask("RSET", "Esquece esta. O envelope recomeça em branco."), answer("250 OK", "Esquecida.")]
      }
      return [
        ...envelope,
        answer("250 OK", "Essa caixa existe aqui."),
        ask("DATA", "Agora vem a mensagem."),
        answer("354 Pode mandar", "O 3 pede que continue. O fim será uma linha só com um ponto."),
        ask("Subject: Oi! … .", "Cabeçalhos, uma linha vazia, o texto e o ponto final."),
        answer("250 Guardada", "A partir daqui, a responsabilidade é do servidor da Bia."),
      ]
    }),
    ask("QUIT", "Era só isso."),
    answer("221 Até logo", "A conexão TCP se fecha."),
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
        text: `Para ${recipientOf(to).address}`,
        detail: "Seu programa entrega a mensagem ao seu servidor, também em SMTP, depois de dizer a senha.",
      },
      {
        from: "outbox",
        to: "ana",
        tone: "answer",
        text: "250 Na fila",
        detail: "Você já pode fechar o computador. O resto é com o servidor.",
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
