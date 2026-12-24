import { LAN_HOSTS, NEIGHBOR_TARGETS } from "@/constants/ping"
import { isNeighbor, type Frame, type LanPing } from "@/engines/ping/neighbors"

import type { Description } from "./describe"

export const NEIGHBORS_READY: Description = {
  title: "A tabela está vazia",
  detail: "O computador sabe o IP do alvo, mas ainda não sabe o MAC de ninguém. Envie um ping.",
}

export function describePing({ target, asked, result }: LanPing): Description {
  const { name, address } = NEIGHBOR_TARGETS[target]
  if (result === "unreachable") {
    return {
      title: "Host inacessível",
      detail: `Quem diz isso é o seu próprio computador. Ninguém respondeu ao ARP por ${address}, e o ping nem saiu.`,
    }
  }
  if (result === "silence") {
    return {
      title: "Esgotado o tempo",
      detail: "O ping saiu para um MAC que ainda estava na tabela, e ninguém voltou. Depois que ela esquecer, a mensagem muda.",
    }
  }
  const inside = isNeighbor(address)
  return {
    title: `${name} respondeu`,
    detail: asked
      ? `Este ping esperou uma pergunta ARP. ${inside ? "O próximo sai direto." : "A tabela guardou o MAC do roteador, não o do site."}`
      : inside
        ? "O MAC estava na tabela, então o pedido saiu direto e o tempo caiu pela metade."
        : "Bastou o MAC do roteador. Ele serve para qualquer endereço de fora.",
  }
}

const milliseconds = (time: number) => `${time.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} ms`

/** Line of the log, in the words that ping uses. */
export function printPing({ target, result, time }: LanPing) {
  if (result === "unreachable") return `De ${LAN_HOSTS.you.address}: host inacessível`
  if (result === "silence" || time === null) return "Esgotado o tempo"
  return `Resposta de ${NEIGHBOR_TARGETS[target].address}: ${milliseconds(time)}`
}

/** Fields of a frame, in the order that they go on the wire. */
export const frameFields = ({ to, from, type, content }: Frame) =>
  [
    ["MAC de destino", to],
    ["MAC de origem", from],
    ["Tipo", type === "ARP" ? "0x0806, ARP" : "0x0800, IPv4"],
    ["Dentro", content],
  ] as const
