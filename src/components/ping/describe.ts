import { MESSAGES, PLACES, SILENT_ROUTER, TARGETS } from "@/constants/ping"
import type { Verdict } from "@/engines/ping/echo"
import type { Leg } from "@/engines/ping/probe"
import type { Attempt } from "@/hooks/usePing"

export type Description = { title: string, detail: string }

export function describeLeg({ kind, from, to, ttl, lost }: Leg): Description {
  return {
    title: MESSAGES[kind].name,
    detail: lost
      ? "Perdido no caminho. Ninguém avisa, e o ping só descobre quando cansa de esperar."
      : `De ${PLACES[from].name} para ${PLACES[to].name}, com TTL ${ttl}.`,
  }
}

/** Line of the log, in the words that ping uses. */
export function printAttempt({ outcome, method }: Attempt) {
  if (outcome.result === "silence") return "Esgotado o tempo"
  const { address } = PLACES[outcome.from]
  if (outcome.result === "exceeded") return `De ${address}: TTL excedido`
  if (outcome.result === "unreachable") return `De ${address}: destino inalcançável`
  if (method === "tcp") return `Porta 443 aberta, ${outcome.time} ms`
  return `Resposta: ttl=${outcome.ttl} tempo=${outcome.time} ms`
}

export function describeAttempt({ outcome, method, target, ttl }: Attempt): Description {
  const { name } = TARGETS[target]
  if (outcome.result === "silence") {
    return {
      title: "Ninguém respondeu",
      detail:
        method === "tcp"
          ? "Nem a porta 443 respondeu desta vez. O pacote pode ter se perdido. Tente de novo."
          : "Pode ser perda, um roteador que não avisa ou um firewall que descarta o ping. O silêncio não diz qual.",
    }
  }
  if (outcome.result === "exceeded") {
    return {
      title: `${PLACES[outcome.from].name} respondeu`,
      detail: `O TTL ${ttl} zerou ali. O roteador descartou o pedido e avisou, com o próprio endereço.`,
    }
  }
  if (outcome.result === "unreachable") {
    return {
      title: "Destino inalcançável",
      detail: `O último roteador procurou o dono de ${TARGETS[target].address} por ARP, e ninguém respondeu.`,
    }
  }
  if (method === "tcp") {
    return { title: "A porta 443 está aberta", detail: `${name} está no ar, responda ou não ao ping.` }
  }
  return {
    title: `${name} respondeu`,
    detail: `A resposta saiu com TTL 64 e chegou com ${outcome.ttl}. São ${64 - outcome.ttl} roteadores no caminho.`,
  }
}

/** Row of the traceroute. */
export function describeHop({ outcome }: Attempt) {
  if (outcome.result === "silence") return { who: "*", what: "não respondeu", time: "" }
  const time = `${outcome.time} ms`
  if (outcome.result === "answered") return { who: "O destino", what: "chegou", time }
  const { name, address } = PLACES[outcome.from]
  return { who: name, what: outcome.result === "unreachable" ? "destino inalcançável" : address, time }
}

export const TRACE_NOTE = `O asterisco é de ${PLACES[SILENT_ROUTER].name}: ele repassa os pacotes, mas não avisa quando descarta um.`

export const VERDICTS: Record<Verdict, Description> = {
  accepted: {
    title: "O ping reconheceu a resposta",
    detail: "Endereços trocados, tipo 0 e soma refeita. O resto voltou igual, e é por ele que o ping sabe de qual pedido se trata.",
  },
  "to-itself": {
    title: "A resposta não saiu do servidor",
    detail: "Com os endereços do pedido, o destino do pacote é o próprio servidor. Quem perguntou nunca fica sabendo.",
  },
  damaged: {
    title: "Descartada: a soma não confere",
    detail: "O conteúdo mudou e o checksum não. Para quem recebe, é uma mensagem estragada no caminho.",
  },
  "still-request": {
    title: "Isso ainda é um pedido",
    detail: "Com tipo 8, o computador entende que o servidor está perguntando. Ele responde, e o ping original segue sem resposta.",
  },
  stranger: {
    title: "Ninguém esperava esta resposta",
    detail: "O identificador diz qual programa perguntou. Com outro número, o sistema não tem a quem entregar.",
  },
  "out-of-order": {
    title: "Resposta a um pedido que não existe",
    detail: "A sequência diz qual dos pedidos foi respondido. O 4 ainda nem saiu, e o 3 continua sem resposta.",
  },
  altered: {
    title: "Os dados voltaram diferentes",
    detail: "O servidor deve devolver os dados do pedido sem mexer. O ping compara e acusa a diferença.",
  },
}
