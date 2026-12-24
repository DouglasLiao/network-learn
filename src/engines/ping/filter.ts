import {
  FLOOD,
  HEAVY_PAGE,
  ICMP_LIMIT,
  OPEN_POLICY,
  SWEEP,
  type FilterMessage,
  type FilterPlace,
  type FilterTestId,
  type RuleAction,
} from "@/constants/ping"

import type { Step } from "./flight"

export type Policy = Readonly<Record<FilterMessage, RuleAction>>
export type FilterStep = Step<FilterPlace>

export type Reports = Readonly<{
  /** Computers that the sweep found. */
  sweep?: { found: number }
  /** Requests that got through, out of all. */
  flood?: { passed: number }
  /** Whether the page arrived, and the size of its packets. */
  page?: { delivered: boolean, size: number }
  /** Who shows up in the list, by time to live. Null for an asterisk. */
  route?: { hops: readonly (FilterPlace | null)[] }
}>

export type FilterState = Readonly<{
  policy: Policy
  /** Results under the present policy. */
  reports: Reports
  /** Test that ended last. */
  latest: FilterTestId | null
  /** What was seen under any policy. */
  stuck: boolean
  contained: boolean
  balanced: boolean
}>

export type FilterTurn = { state: FilterState, steps: readonly FilterStep[] }

export const START: FilterState = {
  policy: OPEN_POLICY,
  reports: {},
  latest: null,
  stuck: false,
  contained: false,
  balanced: false,
}

/** Another policy makes the results so far worthless. */
export const withRule = (state: FilterState, message: FilterMessage, action: RuleAction): FilterState => ({
  ...state,
  policy: { ...state.policy, [message]: action },
  reports: {},
  latest: null,
})

/** Which messages get in, given when each one arrives, in seconds. The limit is a bucket that fills up with time. */
export function admit(action: RuleAction, arrivals: readonly number[]): readonly boolean[] {
  if (action !== "limit") return arrivals.map(() => action === "allow")
  let credit = ICMP_LIMIT.burst
  let previous = 0
  return arrivals.map((time) => {
    credit = Math.min(ICMP_LIMIT.burst, credit + (time - previous) * ICMP_LIMIT.perSecond)
    previous = time
    if (credit < 1) return false
    credit--
    return true
  })
}

const FROM_OUTSIDE = ["outside", "transit", "provider", "firewall"] as const satisfies readonly FilterPlace[]
const TO_OUTSIDE = FROM_OUTSIDE.toReversed()
/** Messages of a row leave during this share of the step. */
const ROW_SHARE = 0.5

const startOf = (i: number, count: number) => (i / count) * ROW_SHARE

function sweep(policy: Policy): { report: Reports["sweep"], steps: readonly FilterStep[] } {
  const { addresses, inUse, perSecond } = SWEEP
  const entered = admit(policy.request, Array.from({ length: addresses }, (_, i) => i / perSecond))
  const found = inUse.filter((address) => entered[address - 1])
  const steps: FilterStep[] = [
    {
      title: `Alguém pergunta a ${addresses} endereços`,
      detail: "Um pedido de eco para cada endereço da empresa. Quem responde mostra que existe.",
      flights: entered.map((passes, i) => ({
        path: passes ? [...FROM_OUTSIDE, "server"] : FROM_OUTSIDE,
        tone: "request",
        lost: !passes,
        start: startOf(i, addresses),
      })),
    },
  ]
  if (found.length > 0) {
    steps.push({
      title: `${found.length} computadores responderam`,
      detail: "Agora quem está de fora sabe quais endereços vale a pena atacar.",
      flights: found.map((_, i) => ({ path: ["server", ...TO_OUTSIDE], tone: "reply", start: startOf(i, found.length) })),
    })
  }
  return { report: { found: found.length }, steps }
}

function flood(policy: Policy): { report: Reports["flood"], steps: readonly FilterStep[] } {
  const { requests, seconds, cubes } = FLOOD
  const entered = admit(policy.request, Array.from({ length: requests }, (_, i) => (i / requests) * seconds))
  const passed = entered.filter(Boolean).length
  /** At least one cube stands for whatever got in. */
  const drawn = Math.ceil((passed / requests) * cubes)
  const steps: FilterStep[] = [
    {
      title: `${requests.toLocaleString("pt-BR")} pedidos em um segundo`,
      detail: "Cada pedido que entra ocupa o servidor e cobra uma resposta.",
      flights: Array.from({ length: cubes }, (_, i) => ({
        path: i < drawn ? [...FROM_OUTSIDE, "server"] : FROM_OUTSIDE,
        tone: "request",
        lost: i >= drawn,
        start: startOf(i, cubes),
      })),
    },
  ]
  if (passed > 0) {
    steps.push({
      title: `O servidor responde a ${passed.toLocaleString("pt-BR")}`,
      detail: "Uma resposta do mesmo tamanho para cada pedido que passou.",
      flights: Array.from({ length: drawn }, (_, i) => ({
        path: ["server", ...TO_OUTSIDE],
        tone: "reply",
        start: startOf(i, drawn),
      })),
    })
  }
  return { report: { passed }, steps }
}

/** The server finds out the size that the way takes, if the warning about it gets in (RFC 1191). */
function page(policy: Policy): { report: Reports["page"], steps: readonly FilterStep[] } {
  const { packet, narrowLink, attempts } = HEAVY_PAGE
  const warned = policy.tooBig === "allow"
  const steps: FilterStep[] = [
    {
      title: "A conexão abre",
      detail: "Os pacotes de abertura do TCP são pequenos e cabem em qualquer enlace.",
      flights: [
        { path: [...FROM_OUTSIDE, "server"], tone: "page" },
        { path: ["server", ...TO_OUTSIDE], tone: "page", start: ROW_SHARE },
      ],
    },
  ]
  let size: number = packet
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const fits = size <= narrowLink
    steps.push({
      title: attempt === 1 ? `A página sai em pacotes de ${size} bytes` : fits ? `Agora com ${size} bytes` : `De novo, com ${size} bytes`,
      detail: fits
        ? "O servidor diminuiu os pacotes, e a página chega inteira."
        : `O enlace depois de Trânsito só leva ${narrowLink}. O pacote pede para não ser dividido, então é descartado.`,
      flights: [
        fits
          ? { path: ["server", ...TO_OUTSIDE], tone: "page" }
          : { path: ["server", "firewall", "provider", "transit"], tone: "page", lost: true },
      ],
    })
    if (fits) return { report: { delivered: true, size }, steps }
    steps.push({
      title: "Trânsito avisa: grande demais",
      detail: warned
        ? `A mensagem de tipo 3, código 4, chega ao servidor e diz o limite: ${narrowLink} bytes.`
        : "O firewall descarta o aviso. O servidor não sabe de nada e vai repetir o mesmo tamanho.",
      flights: [
        {
          path: warned ? ["transit", "provider", "firewall", "server"] : ["transit", "provider", "firewall"],
          tone: "warning",
          lost: !warned,
        },
      ],
    })
    if (warned) size = narrowLink
  }
  return { report: { delivered: false, size }, steps }
}

/** An employee traces the way out. The questions leave freely; what is filtered is what comes back. */
function route(policy: Policy): { report: Reports["route"], steps: readonly FilterStep[] } {
  const hops = (["provider", "transit", "outside"] as const).map((place, i) => {
    const arrived = place === "outside"
    const allowed = policy[arrived ? "reply" : "expired"] === "allow"
    const way = TO_OUTSIDE.slice(0, TO_OUTSIDE.indexOf(place) + 1)
    const steps: FilterStep[] = [
      {
        title: `Pedido com TTL ${i + 1}`,
        detail: arrived ? "Este tem fôlego para chegar ao destino." : "O TTL zera neste roteador, que descarta o pedido.",
        flights: [{ path: ["staff", ...way], tone: "request", lost: !arrived }],
      },
      {
        title: arrived ? "O destino responde" : "O roteador avisa: tempo excedido",
        detail: allowed
          ? "A mensagem entra, e mais uma linha aparece na lista."
          : "O firewall descarta a mensagem, e a lista ganha um asterisco.",
        flights: [
          {
            path: allowed ? [...way.toReversed(), "staff"] : way.toReversed(),
            tone: arrived ? "reply" : "warning",
            lost: !allowed,
          },
        ],
      },
    ]
    return { seen: allowed ? place : null, steps }
  })
  return { report: { hops: hops.map(({ seen }) => seen) }, steps: hops.flatMap(({ steps }) => steps) }
}

const TESTS = { sweep, flood, page, route }

/** A sweep finds nobody, and nothing useful breaks. */
export const isBalanced = ({ sweep, page, route }: Reports) =>
  sweep?.found === 0 && page?.delivered === true && route !== undefined && !route.hops.includes(null)

export function runTest(state: FilterState, test: FilterTestId): FilterTurn {
  const { report, steps } = TESTS[test](state.policy)
  const reports: Reports = { ...state.reports, [test]: report }
  const { flood, page } = reports
  return {
    state: {
      ...state,
      reports,
      latest: test,
      stuck: state.stuck || page?.delivered === false,
      contained: state.contained || (flood !== undefined && flood.passed > 0 && flood.passed < FLOOD.requests),
      balanced: state.balanced || isBalanced(reports),
    },
    steps,
  }
}
