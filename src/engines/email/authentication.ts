import {
  FORWARDED_ADDRESS,
  HOME_DOMAIN,
  LOOKALIKE_DOMAIN,
  SENDER_ADDRESSES,
  type IdentityPlace,
  type Policy,
  type SenderDomain,
  type SenderId,
  type Verdict,
} from "@/constants/email"

import type { PostStep, StepValues } from "./step"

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

const KEYS: Record<SenderId, string> = { ana: "home-key", eva: "eve-key" }
/** Never shown: only whether it changed on the way matters. */
const BODY = "Hi! The bill is attached."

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
    body: settings.footer ? `${BODY}\nSent by the list` : BODY,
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
export type IdentityLine =
  | "toForwarder"
  | "mailFrom"
  | "askSpf"
  | "listed"
  | "unlisted"
  | "askKey"
  | "signed"
  | "unsigned"
  | "askDmarc"
  | "proven"
  | "unproven"
  | Verdict
export type IdentityStep = PostStep<IdentityPlace, IdentityLine>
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

const ask = (line: IdentityLine, values: StepValues): IdentityStep => ({ from: "gate", to: "dns", tone: "ask", line, values })
const answer = (line: IdentityLine, good: boolean, values?: StepValues): IdentityStep => ({
  from: "dns",
  to: "gate",
  tone: good ? "answer" : "error",
  line,
  values,
})

function checks({ letter, spf, dkim, passed, policy }: Report, settings: IdentitySettings): readonly IdentityStep[] {
  const allowed = recordsOf(letter.envelope, settings.policy).spf.join(", ")
  const { signature, ip } = letter
  const listed = spf.result === "pass"
  const signed = dkim.result === "pass"
  return [
    ask("askSpf", { domain: letter.envelope }),
    answer(listed ? "listed" : "unlisted", listed, { allowed, ip }),
    ...(signature ? [ask("askKey", { domain: signature.domain }), answer(signed ? "signed" : "unsigned", signed)] : []),
    ask("askDmarc", { domain: letter.author }),
    answer(passed ? "proven" : "unproven", passed, { policy }),
  ]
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
            line: "toForwarder",
            values: { address: FORWARDED_ADDRESS },
          } as const,
        ]
      : []),
    {
      from: courier,
      to: "gate",
      tone: "ask",
      line: "mailFrom",
      values: { envelope: letter.envelope, author: letter.author, ip: letter.ip },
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
        line: verdict,
      },
    ],
  }
}

/** Whether the reader is shown the name of someone who did not write. */
export const isForged = ({ sender, author }: IdentitySettings) => sender === "eva" && author !== LOOKALIKE_DOMAIN
