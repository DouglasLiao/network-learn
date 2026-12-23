import { LOCAL_ROUND_TRIP, LOOKUP_TIME, SERVER_TIME, STEP_IDS, type StepId } from "@/constants/page-load"

export type Conditions = Readonly<{
  /** Milliseconds to the server and back. */
  roundTrip: number
  /** The computer already had an address and knew the router. */
  joined: boolean
  /** The address of the site was in memory. */
  resolved: boolean
  /** A connection from an earlier request was still open. */
  connected: boolean
}>

export type PlaceId = "client" | "router" | "dns" | "web"

export type LoadMessage = {
  step: StepId
  from: PlaceId
  to: PlaceId
  title: string
  /** Milliseconds from one end to the other. */
  duration: number
}

type Exchange = readonly [place: Exclude<PlaceId, "client">, question: string, answer: string]

/** Questions and answers of each step, in the order in which a page needs them. */
const EXCHANGES: Record<StepId, readonly Exchange[]> = {
  dhcp: [
    ["router", "Descoberta, para todos: há um servidor DHCP?", "Oferta: use este endereço"],
    ["router", "Pedido: aceito o endereço", "Confirmação, com máscara, roteador e DNS"],
  ],
  arp: [["router", "Para todos: quem tem o IP do roteador?", "Sou eu, e este é meu MAC"]],
  dns: [["dns", "Qual é o IP de loja.example?", "É 192.0.2.10"]],
  tcp: [["web", "SYN: quero abrir uma conexão", "SYN-ACK: aceito"]],
  tls: [["web", "Cifras que aceito e minha parte da chave", "Minha parte, certificado e assinatura"]],
  http: [["web", "GET / HTTP/1.1", "200 OK, com a página"]],
}

function skips({ joined, resolved, connected }: Conditions, step: StepId) {
  if (step === "dhcp" || step === "arp") return joined
  // An open connection already knows where the server is.
  if (step === "dns") return resolved || connected
  return step !== "http" && connected
}

function roundTripTo(place: Exchange[0], { roundTrip }: Conditions) {
  return { router: LOCAL_ROUND_TRIP, dns: LOOKUP_TIME, web: roundTrip }[place]
}

export type LoadStep = { id: StepId, start: number, duration: number, skipped: boolean }

/** What happens between the click and the page, one step after the other. */
export function loadPage(conditions: Conditions) {
  let now = 0
  const messages: LoadMessage[] = []
  const steps = STEP_IDS.map((id): LoadStep => {
    const start = now
    if (skips(conditions, id)) return { id, start, duration: 0, skipped: true }
    for (const [place, question, answer] of EXCHANGES[id]) {
      const oneWay = roundTripTo(place, conditions) / 2
      const thinking = id === "http" ? SERVER_TIME : 0
      messages.push({ step: id, from: "client", to: place, title: question, duration: oneWay })
      messages.push({ step: id, from: place, to: "client", title: answer, duration: oneWay + thinking })
      now += 2 * oneWay + thinking
    }
    return { id, start, duration: now - start, skipped: false }
  })
  return { steps, messages, total: now }
}
