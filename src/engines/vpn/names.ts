import {
  COMPANY_DOMAIN,
  NAMES,
  type NamePlace,
  type NameTone,
  type ResolverChoice,
  type SiteName,
  type TunnelRoute,
} from "@/constants/vpn"

export type NameSettings = Readonly<{
  site: SiteName
  /** Who the computer asks. */
  resolver: ResolverChoice
  /** What goes through the VPN. */
  route: Exclude<TunnelRoute, "off">
}>

/** How someone learned the name: by getting the question, or by seeing the connection open. */
export type Clue = "question" | "connection" | null

/** An attempt to open a site, and who learned its name. */
export type Visit = NameSettings &
  Readonly<{ answer: string | null, answeredBy: "cafe" | "office", cafe: Clue, office: Clue, public: Clue }>

export type NamesState = Readonly<{ settings: NameSettings, visits: readonly Visit[], latest: Visit | null }>

/** What happens in a step. The lesson has a text for each. */
export type NameEvent =
  | "askCafe"
  | "askCafeDespiteVpn"
  | "cafeForwards"
  | "publicReplies"
  | "publicIgnores"
  | "cafeReplies"
  | "cafeFails"
  | "askOffice"
  | "gatewayDelivers"
  | "officeForwards"
  | "officeReplies"
  | "officeRepeats"
  | "gatewayReturns"
  | "openInside"
  | "internalOpens"
  | "siteOpensForCompany"
  | "openOutside"
  | "siteOpens"

type NameMove = Readonly<{
  id: NameEvent
  from: NamePlace
  to: NamePlace
  tone: NameTone
  /** What can be read on the packet. */
  caption: "question" | "answer" | "sealed" | "site"
}>
/** The answer is null when nobody knows the name. */
export type NameStep = NameMove & Readonly<{ site: SiteName, answer: string | null }>
export type NamesTurn = { state: NamesState, steps: readonly NameStep[] }

export const START: NamesState = {
  settings: { site: "intranet.empresa.example", resolver: "cafe", route: "company" },
  visits: [],
  latest: null,
}

export const withSettings = (state: NamesState, change: Partial<NameSettings>): NamesState => ({
  ...state,
  settings: { ...state.settings, ...change },
  latest: null,
})

const belongsTo = (name: string, domain: string) => name === domain || name.endsWith(`.${domain}`)

/** The resolver that gets the question. */
export const resolverFor = ({ site, resolver }: NameSettings) =>
  resolver === "split" ? (belongsTo(site, COMPANY_DOMAIN) ? "office" : "cafe") : resolver

const isPrivate = (address: string) => address.startsWith("10.")

/** Asks for the address of a site and then opens it. */
export function open(state: NamesState): NamesTurn {
  const { settings } = state
  const { site, route } = settings
  const answeredBy = resolverFor(settings)
  const known = NAMES[site]
  // The DNS of the company asks the public one about what is not its own.
  const askedPublic = answeredBy === "cafe" || known.office === null
  const answer = answeredBy === "office" ? (known.office ?? known.public) : known.public
  const inside = answer !== null && (route === "all" || isPrivate(answer))

  const visit: Visit = {
    ...settings,
    answer,
    answeredBy,
    cafe: answeredBy === "cafe" ? "question" : answer !== null && !inside ? "connection" : null,
    office: answeredBy === "office" ? "question" : inside ? "connection" : null,
    public: askedPublic ? "question" : null,
  }
  const ask = answeredBy === "cafe" ? askCafe(route, answer !== null) : askOffice(askedPublic)
  const connect = answer === null ? [] : inside ? connectInside(answer) : CONNECT_OUTSIDE
  return {
    state: { ...state, visits: [...state.visits, visit], latest: visit },
    steps: [...ask, ...connect].map((move) => ({ ...move, site, answer })),
  }
}

function askCafe(route: NameSettings["route"], known: boolean): readonly NameMove[] {
  const tone = known ? "plain" : "failed"
  return [
    { id: route === "all" ? "askCafeDespiteVpn" : "askCafe", from: "you", to: "cafe", tone: "plain", caption: "question" },
    { id: "cafeForwards", from: "cafe", to: "public", tone: "plain", caption: "question" },
    { id: known ? "publicReplies" : "publicIgnores", from: "public", to: "cafe", tone, caption: "answer" },
    { id: known ? "cafeReplies" : "cafeFails", from: "cafe", to: "you", tone, caption: "answer" },
  ]
}

const askOffice = (askedPublic: boolean): readonly NameMove[] => [
  { id: "askOffice", from: "you", to: "gateway", tone: "sealed", caption: "sealed" },
  { id: "gatewayDelivers", from: "gateway", to: "office", tone: "plain", caption: "question" },
  ...(askedPublic
    ? ([
        { id: "officeForwards", from: "office", to: "public", tone: "plain", caption: "question" },
        { id: "publicReplies", from: "public", to: "office", tone: "plain", caption: "answer" },
      ] as const)
    : []),
  {
    id: askedPublic ? "officeRepeats" : "officeReplies",
    from: "office",
    to: "gateway",
    tone: "plain",
    caption: "answer",
  },
  { id: "gatewayReturns", from: "gateway", to: "you", tone: "sealed", caption: "sealed" },
]

const connectInside = (answer: string): readonly NameMove[] => [
  { id: "openInside", from: "you", to: "gateway", tone: "sealed", caption: "sealed" },
  isPrivate(answer)
    ? { id: "internalOpens", from: "gateway", to: "internal", tone: "plain", caption: "site" }
    : { id: "siteOpensForCompany", from: "gateway", to: "site", tone: "plain", caption: "site" },
]

const CONNECT_OUTSIDE: readonly NameMove[] = [
  { id: "openOutside", from: "you", to: "cafe", tone: "plain", caption: "site" },
  { id: "siteOpens", from: "cafe", to: "site", tone: "plain", caption: "site" },
]

/** A name that got one address from outside and another from inside. */
export const hasTwoAnswers = (visits: readonly Visit[]) =>
  visits.some(({ site, answer }) =>
    visits.some((other) => other.site === site && other.answer !== answer && other.answer !== null && answer !== null),
  )

/** The café got the name of a site although everything else goes through the VPN. */
export const hasLeak = (visits: readonly Visit[]) =>
  visits.some(({ route, cafe }) => route === "all" && cafe === "question")

/** With the same settings, the company got only what is hers, and the café got nothing of hers. */
export const isDivided = (visits: readonly Visit[]) =>
  visits.some(
    (own) =>
      own.answer !== null &&
      own.cafe === null &&
      visits.some(
        (other) =>
          other.answer !== null && other.office === null && other.resolver === own.resolver && other.route === own.route,
      ),
  )
