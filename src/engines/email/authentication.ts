import {
  HOME_DOMAIN,
  LOOKALIKE_DOMAIN,
  SENDER_ADDRESSES,
  type IdentityPlace,
  type Policy,
  type SenderDomain,
  type SenderId,
  type Verdict,
} from "@/constants/email"

import type { PostStep } from "./step"

export type IdentitySettings = Readonly<{
  sender: SenderId
  /** What becomes of the letters of Ana on the way. */
  forwarded: boolean
  footer: boolean
  /** What Eva writes: the author that the reader sees, the sender of the envelope and the domain of the signature. */
  author: SenderDomain
  envelope: SenderDomain
  signature: SenderDomain | null
  /** What the domain of Ana asks for when a letter fails. */
  policy: Policy
}>

type Signature = Readonly<{ domain: SenderDomain, key: string, signedBody: string }>
export type SignedLetter = Readonly<{
  /** Address of the server that knocks on the door, which may not be the first one. */
  ip: string
  author: SenderDomain
  envelope: SenderDomain
  signature: Signature | null
  body: string
}>

type DomainRecords = Readonly<{ spf: readonly string[], dkimKey: string, policy: Policy }>

const KEYS: Record<SenderId, string> = { ana: "chave da casa", eva: "chave da Eva" }
const BODY = "Oi! Segue o boleto."

/** What each domain publishes in the DNS. Eva owns the lookalike, and takes good care of it. */
export const recordsOf = (domain: SenderDomain, policy: Policy): DomainRecords =>
  domain === HOME_DOMAIN
    ? { spf: [SENDER_ADDRESSES.ana], dkimKey: KEYS.ana, policy }
    : { spf: [SENDER_ADDRESSES.eva], dkimKey: KEYS.eva, policy: "none" }

/** The letter as it arrives. */
export function letterOf(settings: IdentitySettings): SignedLetter {
  if (settings.sender === "eva") {
    const { author, envelope, signature } = settings
    return {
      ip: SENDER_ADDRESSES.eva,
      author,
      envelope,
      // She may write any domain in the signature, but only has her own key.
      signature: signature && { domain: signature, key: KEYS.eva, signedBody: BODY },
      body: BODY,
    }
  }
  return {
    ip: settings.forwarded ? SENDER_ADDRESSES.forwarder : SENDER_ADDRESSES.ana,
    author: HOME_DOMAIN,
    envelope: HOME_DOMAIN,
    signature: { domain: HOME_DOMAIN, key: KEYS.ana, signedBody: BODY },
    body: settings.footer ? `${BODY}\nEnviado pela lista` : BODY,
  }
}

export type CheckResult = "pass" | "fail" | "none"
export type Check = Readonly<{
  domain: SenderDomain | null
  result: CheckResult
  /** Whether the domain checked is the one that the reader sees. */
  aligned: boolean
}>
export type Report = Readonly<{ letter: SignedLetter, spf: Check, dkim: Check, passed: boolean, policy: Policy, verdict: Verdict }>

/** SPF looks at the envelope, DKIM at the signature, and DMARC asks that one of them speaks for the author. */
export function authenticate(letter: SignedLetter, policy: Policy): Report {
  const { ip, author, envelope, signature, body } = letter
  const spf: Check = {
    domain: envelope,
    result: recordsOf(envelope, policy).spf.includes(ip) ? "pass" : "fail",
    aligned: envelope === author,
  }
  const isGenuine = signature && signature.key === recordsOf(signature.domain, policy).dkimKey && signature.signedBody === body
  const dkim: Check = {
    domain: signature?.domain ?? null,
    result: signature ? (isGenuine ? "pass" : "fail") : "none",
    aligned: signature?.domain === author,
  }
  const passed = [spf, dkim].some(({ result, aligned }) => result === "pass" && aligned)
  const asked = recordsOf(author, policy).policy
  const verdict: Verdict = passed || asked === "none" ? "inbox" : asked === "quarantine" ? "spam" : "rejected"
  return { letter, spf, dkim, passed, policy: asked, verdict }
}

export type IdentityState = Readonly<{
  settings: IdentitySettings
  /** What became of the latest letter sent with these settings. */
  report: Report | null
  tally: Readonly<Record<Verdict, number>>
}>
export type IdentityStep = PostStep<IdentityPlace>
export type IdentityTurn = { state: IdentityState, steps: readonly IdentityStep[] }

export const START: IdentityState = {
  settings: {
    sender: "eva",
    forwarded: false,
    footer: false,
    author: HOME_DOMAIN,
    envelope: HOME_DOMAIN,
    signature: null,
    policy: "none",
  },
  report: null,
  tally: { inbox: 0, spam: 0, rejected: 0 },
}

/** Another setting makes the latest report meaningless. */
export const configure = (state: IdentityState, change: Partial<IdentitySettings>): IdentityState => ({
  ...state,
  settings: { ...state.settings, ...change },
  report: null,
})

const ask = (text: string, detail: string): IdentityStep => ({ from: "gate", to: "dns", tone: "ask", text, detail })
const answer = (text: string, detail: string, good: boolean): IdentityStep => ({
  from: "dns",
  to: "gate",
  tone: good ? "answer" : "error",
  text,
  detail,
})

function checks({ letter, spf, dkim, passed, policy }: Report, settings: IdentitySettings): readonly IdentityStep[] {
  const allowed = recordsOf(letter.envelope, settings.policy).spf.join(", ")
  const { signature } = letter
  return [
    ask(`SPF de ${letter.envelope}?`, "Que endereços podem enviar por este domínio, o do envelope?"),
    spf.result === "pass"
      ? answer(`Só ${allowed}`, `Quem bateu à porta foi ${letter.ip}. Está na lista.`, true)
      : answer(`Só ${allowed}`, `Quem bateu à porta foi ${letter.ip}. Não está na lista.`, false),
    ...(signature
      ? [
          ask(`Chave de ${signature.domain}?`, "É o domínio que a assinatura DKIM diz ter. A chave pública dele está no DNS."),
          dkim.result === "pass"
            ? answer("Chave pública", "A assinatura confere, e o texto é o mesmo que foi assinado.", true)
            : answer("Chave pública", "A assinatura não confere: ou a chave é outra, ou o texto mudou.", false),
        ]
      : []),
    ask(`DMARC de ${letter.author}?`, "Agora vale o domínio que a Bia vai ler. Uma das provas tem de ser dele."),
    passed
      ? answer(`p=${policy}`, "Uma das provas vale para esse domínio. A política nem é usada.", true)
      : answer(`p=${policy}`, "Nenhuma prova vale para esse domínio. O dono dele diz o que fazer.", false),
  ]
}

const OUTCOMES: Record<Verdict, { text: string, detail: string }> = {
  inbox: { text: "250 Aceita, na entrada", detail: "A Bia vai ver esta mensagem entre as outras." },
  spam: { text: "250 Aceita, no spam", detail: "Ela entra, mas fica separada, sob suspeita." },
  rejected: { text: "550 Recusada", detail: "Ela nem entra. Quem tentou entregar recebe o aviso." },
}

/** Sends the letter described by the settings, up to where it ends. */
export function send(state: IdentityState): IdentityTurn {
  const { settings, tally } = state
  const letter = letterOf(settings)
  const report = authenticate(letter, settings.policy)
  const { verdict } = report
  const courier: IdentityPlace = settings.sender === "ana" && settings.forwarded ? "forwarder" : settings.sender
  const way: readonly IdentityStep[] = [
    ...(courier === "forwarder"
      ? [
          {
            from: "ana",
            to: "forwarder",
            tone: "ask",
            text: "Para bia@faculdade.example",
            detail: "A Bia pediu à faculdade que repasse tudo para a caixa atual dela.",
          } as const,
        ]
      : []),
    {
      from: courier,
      to: "gate",
      tone: "ask",
      text: `MAIL FROM:<ana@${letter.envelope}>`,
      detail: `O IP de quem entrega é ${letter.ip}. Na carta, a Bia vai ler: De ana@${letter.author}.`,
    },
  ]
  return {
    state: { ...state, report, tally: { ...tally, [verdict]: tally[verdict] + 1 } },
    steps: [
      ...way,
      ...checks(report, settings),
      {
        from: "gate",
        to: verdict === "rejected" ? courier : verdict,
        tone: verdict === "inbox" ? "answer" : "error",
        ...OUTCOMES[verdict],
      },
    ],
  }
}

/** Whether the reader is shown the name of someone who did not write. */
export const isForged = ({ sender, author }: IdentitySettings) => sender === "eva" && author !== LOOKALIKE_DOMAIN
