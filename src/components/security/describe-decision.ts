import { ACTIONS, DESTINATIONS, FLOW_NAMES, SOURCES } from "@/constants/security"
import type { PerimeterState } from "@/engines/security/perimeter"
import type { Rule } from "@/engines/security/policy"

export const describeRule = ({ action, source, destination, port }: Rule) =>
  `${ACTIONS[action]} de ${SOURCES[source]} para ${DESTINATIONS[destination]}, ${
    port === "any" ? "todas as portas" : `porta ${port}`
  }`

export function describeDecision({ lastDecision, settings }: PerimeterState) {
  if (!lastDecision) return null
  const { flow, packet, action, by, correct } = lastDecision
  const reason =
    by === "connection"
      ? "é resposta de uma conexão conhecida"
      : by === "default"
        ? "nenhuma regra fala dele"
        : `regra ${settings.rules.indexOf(by) + 1}`
  return {
    title: `${FLOW_NAMES[flow]}, porta ${packet.destinationPort}`,
    result: `${action === "allow" ? "Passou" : "Barrado"}: ${reason}.`,
    correct,
  }
}
