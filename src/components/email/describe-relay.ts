import { CUT_ZONES, HOPS, RELAY_PLACES, type CutZone } from "@/constants/email"
import { isDelivered, zoneAt, type RelayState, type RelayStep } from "@/engines/email/relay"

const AFTER_CUT: Record<CutZone, { title: string, detail: string }> = {
  early: {
    title: "Caiu antes do ponto final",
    detail: "Quem recebia joga fora o pedaço. Quem enviava ainda tem a mensagem inteira e vai tentar de novo.",
  },
  gap: {
    title: "Caiu antes do 250",
    detail: "Quem recebia já guardou a mensagem. Quem enviava não ouviu o sim e vai mandar outra cópia.",
  },
  late: {
    title: "Caiu depois do 250",
    detail: "Os dois já sabiam da entrega. Não há nada a repetir.",
  },
}

/** What a cut would do right now, in a few words. */
export function describeRisk({ open }: RelayState) {
  if (!open) return "Sem conexão aberta."
  const zone = zoneAt(open.heard)
  const outcome = {
    early: "a mensagem espera e vai de novo.",
    gap: "a mensagem chega repetida.",
    late: "nada muda.",
  }[zone]
  return `${CUT_ZONES[zone].label}. Se cair agora, ${outcome}`
}

export function describeRelay(relay: RelayState, current: RelayStep | undefined) {
  const { open, broken, copies, log } = relay
  const line = current ?? (open ? log.at(-1) : undefined)
  if (line) return { title: `${RELAY_PLACES[line.from]}: ${line.text}`, detail: line.detail }

  if (isDelivered(relay)) {
    return copies.inbox > 1
      ? {
          title: `Chegou ${copies.inbox} vezes`,
          detail: "Na dúvida, o SMTP repete. Uma cópia a mais incomoda menos do que uma mensagem perdida.",
        }
      : {
          title: "Chegou uma vez só",
          detail: broken
            ? "A conexão caiu depois do 250. Os dois já sabiam da entrega, então nada se repete."
            : `Foram ${relay.connections} conexões. Recomece e corte em outro momento.`,
        }
  }
  if (broken) return AFTER_CUT[broken.zone]
  if (relay.connections === 0) {
    return { title: "Duas conexões pela frente", detail: "Avance linha por linha e corte a conexão quando quiser." }
  }
  if (copies.ana > 0) {
    return { title: "Ainda falta uma cópia", detail: "Você não ouviu o 250. Seu programa espera um pouco e manda a mensagem de novo." }
  }
  return {
    title: "Um trecho já foi",
    detail: `Agora ${RELAY_PLACES[HOPS[1].from].toLowerCase()} abre outra conexão, com o servidor da Bia. Você já pode desligar o computador.`,
  }
}
