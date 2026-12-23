import { HOST, SERVER } from "@/constants/routing"
import type { NetworkSnapshot } from "@/engines/routing/network"
import type { TraceHop, TrafficEvent } from "@/engines/routing/traffic"

export function describeRoute({ route: { path, outcome }, source, cost, algorithm, converged }: NetworkSnapshot) {
  if (outcome === "arrives") return `Rota: ${path.join(" → ")}, custo ${cost}`
  if (outcome === "loops") return `Laço: ${path.join(" → ")}, e tudo de novo`
  const at = path[path.length - 1]
  if (algorithm === "distance-vector" && !converged) return `${at} ainda não sabe por onde ir`
  return at === source ? `Sem rota: o roteador ${at} descarta os pacotes` : `Sem rota a partir de ${at}`
}

export function describeEvent({ kind, at }: TrafficEvent) {
  switch (kind) {
    case "delivered":
      return "Um pacote chegou ao servidor."
    case "expired":
      return `O TTL chegou a zero em ${at}: pacote descartado, e um aviso ICMP volta à origem.`
    case "unreachable":
      return `${at} não tem rota: pacote descartado, e um aviso ICMP volta à origem.`
    default:
      return "Um pacote se perdeu no enlace que caiu."
  }
}

export function describeHop({ router, result }: TraceHop) {
  switch (result) {
    case "waiting":
      return { who: "…", what: "aguardando" }
    case "lost":
      return { who: "*", what: "sem resposta" }
    case "expired":
      return { who: router ?? "", what: "tempo excedido" }
    case "unreachable":
      return { who: router ?? "", what: "destino inalcançável" }
    default:
      return { who: router === SERVER || router === HOST ? "servidor" : (router ?? ""), what: "chegou" }
  }
}
