import { EXCHANGERS, type ExchangerId } from "@/constants/email"
import type { RouteState } from "@/engines/email/exchangers"

/** Where things stand between two rounds. `sent` says whether a round has just ended. */
export function describeRoute({ published, preference, queue, delivered }: RouteState, sent: boolean) {
  if (queue > 0) {
    return {
      title: "Pacote descartado, mensagem guardada",
      detail: published
        ? "Nenhum dos servidores do MX atendeu. O site não serve de reserva: com MX, o endereço do domínio nem é tentado."
        : "Sem MX, só havia o endereço do domínio para tentar. Os roteadores esqueceram o pacote; o seu servidor guarda a mensagem.",
    }
  }
  const last = delivered.at(-1)
  if (sent && last) {
    const { short } = EXCHANGERS[last.host]
    if (last.host === "site") return { title: "Entregue sem MX", detail: "Foi para o endereço do próprio domínio, a máquina do site." }
    if (last.fallback) return { title: `O ${short} salvou a entrega`, detail: "O primeiro da lista não atendeu. O seu servidor passou ao seguinte, na mesma hora." }
    if (last.drawn) return { title: "Um sorteio a cada mensagem", detail: `Com prioridades iguais, ninguém é o primeiro. A última foi para o ${short}.` }
    return { title: `Entregue ao ${short}`, detail: "Ele tem o menor número, então foi o primeiro da lista." }
  }
  if (!published) return { title: "O domínio não tem MX", detail: "Envie uma mensagem e veja a que endereço ela vai." }
  return preference.main === preference.backup
    ? { title: "Dois servidores empatados", detail: "Envie várias mensagens e veja quem recebe cada uma." }
    : { title: "O menor número vem primeiro", detail: "Envie uma mensagem. Depois mude os registros ou derrube alguém." }
}

export const receivedBy = ({ delivered }: RouteState, id: ExchangerId) => delivered.filter(({ host }) => host === id).length
