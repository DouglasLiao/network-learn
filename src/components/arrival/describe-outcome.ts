import { CONSEQUENCES, LAYERS } from "@/constants/arrival"
import type { DeskState } from "@/engines/arrival/desk"

export function describeOutcome({ verdict }: DeskState) {
  if (!verdict) return null
  const { correct, fault } = verdict
  if (!fault) {
    return correct
      ? { title: "Pedido entregue", detail: "Todas as camadas conferem. O servidor responde 200 com a página." }
      : { title: "Esse pacote estava bom", detail: "Todos os campos conferiam. O cliente vai ter que enviar de novo." }
  }
  const { layer, field } = fault
  return {
    title: `${correct ? "Isso mesmo" : "Não era isso"}: o problema estava em ${field.name}, na camada de ${LAYERS[layer].name}`,
    detail: CONSEQUENCES[`${layer}.${field.id}`],
  }
}
