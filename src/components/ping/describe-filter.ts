import { FILTER_PLACES, FLOOD, HEAVY_PAGE, ICMP_LIMIT, SWEEP, type FilterTestId } from "@/constants/ping"
import { isBalanced, type FilterState, type Reports } from "@/engines/ping/filter"

import type { Description } from "./describe"

export const FILTER_READY: Description = {
  title: "Regras prontas para testar",
  detail: "Elas valem para o ICMP que chega de fora. O que sai da empresa passa sempre. Escolha um teste.",
}

/** Result of a test, and whether it is what the owner of the network wants. Null before the test. */
export function resultOf(test: FilterTestId, { sweep, flood, page, route }: Reports) {
  if (test === "sweep" && sweep) {
    return { good: sweep.found === 0, text: sweep.found === 0 ? "Ninguém apareceu" : `${sweep.found} de ${SWEEP.inUse.length} descobertos` }
  }
  if (test === "flood" && flood) {
    return { good: flood.passed < FLOOD.requests, text: `${flood.passed.toLocaleString("pt-BR")} de ${FLOOD.requests.toLocaleString("pt-BR")} entraram` }
  }
  if (test === "page" && page) {
    return { good: page.delivered, text: page.delivered ? `Chegou, em pacotes de ${page.size}` : "Abriu e travou" }
  }
  if (test === "route" && route) {
    const list = route.hops.map((hop) => (hop ? FILTER_PLACES[hop] : "*")).join(", ")
    return { good: !route.hops.includes(null), text: list }
  }
  return null
}

export function describeTest({ latest, policy, reports }: FilterState): Description {
  const { sweep, flood, page, route } = reports
  if (isBalanced(reports) && latest !== "flood") {
    return {
      title: "Escondida e funcionando",
      detail: "O pedido de eco fica de fora, e os avisos entram. Filtrar por tipo resolve o que bloquear tudo estraga.",
    }
  }
  if (latest === "sweep" && sweep) {
    if (sweep.found === 0) {
      return { title: "A varredura não achou ninguém", detail: "Silêncio total. Mas quem testar a porta 443 ainda descobre o site." }
    }
    return policy.request === "limit"
      ? {
          title: `A varredura achou ${sweep.found}`,
          detail: `Passaram os ${ICMP_LIMIT.burst} primeiros pedidos. Quem varrer devagar acha todos: limitar não esconde.`,
        }
      : { title: `A varredura achou os ${sweep.found}`, detail: "Cada resposta de eco entregou um endereço em uso." }
  }
  if (latest === "flood" && flood) {
    if (flood.passed === 0) {
      return { title: "Nada entrou", detail: "O servidor está a salvo, mas também não responde a quem só queria testar a rede." }
    }
    return flood.passed < FLOOD.requests
      ? {
          title: `Só ${flood.passed} entraram`,
          detail: `São ${ICMP_LIMIT.burst} de uma vez e mais ${ICMP_LIMIT.perSecond} por segundo. Um ping comum manda 1 por segundo e nem percebe.`,
        }
      : { title: "O servidor ficou ocupado respondendo", detail: "Todos os pedidos entraram, e cada um cobrou dele uma resposta." }
  }
  if (latest === "page" && page) {
    return page.delivered
      ? { title: "A página chegou", detail: `O aviso de tipo 3, código 4, ensinou ao servidor o tamanho certo: ${page.size} bytes.` }
      : {
          title: "Abriu e travou",
          detail: `A conexão existe, mas pacotes de ${HEAVY_PAGE.packet} bytes somem no caminho. O aviso que explicaria isso foi barrado.`,
        }
  }
  if (latest === "route" && route) {
    return route.hops.includes(null)
      ? { title: "Traceroute com asteriscos", detail: "Os roteadores avisaram, e o firewall jogou fora. Quem procura um defeito fica sem o mapa." }
      : { title: "O caminho apareceu inteiro", detail: "Os avisos de tempo excedido entraram, um para cada roteador, e depois a resposta de eco." }
  }
  return FILTER_READY
}
