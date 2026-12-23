import { BROADCAST, type HostId } from "@/constants/link"
import { portOf } from "@/engines/link/lesson-frame"
import type { LanEvent } from "@/engines/link/switched-lan"

export function describeEvent(event: LanEvent | null) {
  if (!event) return { name: "Tabela vazia", detail: "O switch ainda não sabe quem está em cada porta." }
  const { kind, source, destination } = event
  if (kind === "rejected") {
    return { name: "Quadro descartado", detail: "O CRC acusou erro. O switch nem aproveitou o endereço de origem." }
  }
  if (kind === "forwarded") {
    const port = portOf(destination as HostId)
    return { name: "Saiu por uma só porta", detail: `A tabela diz que ${destination} está na porta ${port}.` }
  }
  return destination === BROADCAST
    ? { name: "Quadro para todos", detail: `Saiu por todas as portas, menos a de ${source}.` }
    : {
        name: "Destino desconhecido",
        detail: `${destination} não está na tabela. O quadro saiu por todas as portas, menos a de ${source}.`,
      }
}
