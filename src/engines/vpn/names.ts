import {
  ADDRESSES,
  COMPANY_DOMAIN,
  NAMES,
  RESOLVER_ADDRESSES,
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

export type NameStep = Readonly<{
  from: NamePlace
  to: NamePlace
  tone: NameTone
  /** What can be read on the packet. */
  caption: string
  text: string
  detail: string
}>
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
  const ask = answeredBy === "cafe" ? askCafe(settings, answer) : askOffice(site, answer, askedPublic)
  const connect = answer === null ? [] : inside ? connectInside(site, answer) : connectOutside(site, answer)
  return { state: { ...state, visits: [...state.visits, visit], latest: visit }, steps: [...ask, ...connect] }
}

function askCafe({ site, route }: NameSettings, answer: string | null): readonly NameStep[] {
  const reply = answer ?? "não existe"
  const tone = answer === null ? "failed" : "plain"
  return [
    {
      from: "you",
      to: "cafe",
      tone: "plain",
      caption: `${site}?`,
      text: `Onde fica ${site}?`,
      detail:
        route === "all"
          ? `Nem com tudo na VPN: ${RESOLVER_ADDRESSES.cafe} está na mesma rede que você, e a pergunta vai direto a ele.`
          : "A pergunta sai por fora do túnel, sem cifra. O café lê o nome.",
    },
    {
      from: "cafe",
      to: "public",
      tone: "plain",
      caption: `${site}?`,
      text: "Repassa a pergunta",
      detail: "O DNS público também recebe o nome, mas não sabe que foi você quem perguntou.",
    },
    {
      from: "public",
      to: "cafe",
      tone,
      caption: reply,
      text: reply,
      detail:
        answer === null
          ? "Esse nome só existe no DNS da empresa. O público nunca ouviu falar dele."
          : "É o endereço que qualquer pessoa receberia.",
    },
    {
      from: "cafe",
      to: "you",
      tone,
      caption: reply,
      text: reply,
      detail: answer === null ? "Sem endereço, o navegador não tem com quem falar." : "Agora o navegador sabe aonde ir.",
    },
  ]
}

function askOffice(site: SiteName, answer: string | null, askedPublic: boolean): readonly NameStep[] {
  const reply = answer ?? "não existe"
  return [
    {
      from: "you",
      to: "gateway",
      tone: "sealed",
      caption: "cifrado",
      text: `Onde fica ${site}?`,
      detail: `O DNS da empresa é ${RESOLVER_ADDRESSES.office}, lá dentro. A pergunta vai pelo túnel, e o café não a lê.`,
    },
    {
      from: "gateway",
      to: "office",
      tone: "plain",
      caption: `${site}?`,
      text: "Entrega a pergunta",
      detail: "Fora do túnel, já dentro da empresa. Ela pode anotar cada nome que você procura.",
    },
    ...(askedPublic
      ? ([
          {
            from: "office",
            to: "public",
            tone: "plain",
            caption: `${site}?`,
            text: "Repassa a pergunta",
            detail: "Esse nome não é da empresa. O DNS dela pergunta ao público, em nome próprio.",
          },
          {
            from: "public",
            to: "office",
            tone: "plain",
            caption: reply,
            text: reply,
            detail: "É o endereço que qualquer pessoa receberia.",
          },
        ] as const)
      : []),
    {
      from: "office",
      to: "gateway",
      tone: "plain",
      caption: reply,
      text: reply,
      detail: askedPublic ? "A resposta volta pelo mesmo caminho." : "É um endereço de dentro. O DNS público não daria esse.",
    },
    {
      from: "gateway",
      to: "you",
      tone: "sealed",
      caption: "cifrado",
      text: "Devolve a resposta",
      detail: "Pelo túnel, como veio a pergunta.",
    },
  ]
}

const connectInside = (site: SiteName, answer: string): readonly NameStep[] => [
  {
    from: "you",
    to: "gateway",
    tone: "sealed",
    caption: "cifrado",
    text: `Abre ${answer}`,
    detail: "O endereço está entre os que vão pela VPN. O café só vê o gateway.",
  },
  {
    from: "gateway",
    to: isPrivate(answer) ? "internal" : "site",
    tone: "plain",
    caption: site,
    text: "Página aberta",
    detail: isPrivate(answer)
      ? "O servidor interno responde."
      : "O pedido sai pela empresa, que fica sabendo do site mesmo sem ter traduzido o nome.",
  },
]

const connectOutside = (site: SiteName, answer: string): readonly NameStep[] => [
  {
    from: "you",
    to: "cafe",
    tone: "plain",
    caption: site,
    text: `Abre ${answer}`,
    detail: `É um endereço público, e a VPN só leva os da empresa, como ${ADDRESSES.internal}. O HTTPS cifra a página, mas o começo da conexão costuma mostrar o nome.`,
  },
  {
    from: "cafe",
    to: "site",
    tone: "plain",
    caption: site,
    text: "Página aberta",
    detail: "O site responde direto. A empresa não participa.",
  },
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
