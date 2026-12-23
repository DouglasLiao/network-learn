import type { FlowId, PerimeterState } from "@/lib/firewall/perimeter";
import type { Action, DestinationFilter, PortFilter, Rule, SourceFilter } from "@/lib/firewall/policy";

export const ACTIONS: Record<Action, string> = { allow: "Permitir", deny: "Bloquear" };
export const SOURCES: Record<SourceFilter, string> = {
  any: "qualquer um",
  admin: "administrador",
  company: "empresa",
};
export const DESTINATIONS: Record<DestinationFilter, string> = {
  any: "qualquer lugar",
  server: "servidor",
  employee: "funcionário",
};
export const PORTS: readonly { value: PortFilter; label: string }[] = [
  { value: "any", label: "todas" },
  { value: 80, label: "80 (HTTP)" },
  { value: 443, label: "443 (HTTPS)" },
  { value: 22, label: "22 (SSH)" },
  { value: 5432, label: "5432 (banco)" },
];

export const describeRule = ({ action, source, destination, port }: Rule) =>
  `${ACTIONS[action]} de ${SOURCES[source]} para ${DESTINATIONS[destination]}, ${
    port === "any" ? "todas as portas" : `porta ${port}`
  }`;

const FLOWS: Record<FlowId, string> = {
  login: "Visitante entrando no site",
  "brute-force": "Atacante tentando senhas de SSH",
  admin: "Administrador acessando por SSH",
  database: "Atacante procurando o banco de dados",
  browsing: "Funcionário abrindo outro site",
  "forged-reply": "Atacante fingindo ser uma resposta",
  reply: "Resposta do outro site ao funcionário",
};

export function describeDecision({ lastDecision, settings }: PerimeterState) {
  if (!lastDecision) return null;
  const { flow, packet, action, by, correct } = lastDecision;
  const reason =
    by === "connection"
      ? "é resposta de uma conexão conhecida"
      : by === "default"
        ? "nenhuma regra fala dele"
        : `regra ${settings.rules.indexOf(by) + 1}`;
  return {
    title: `${FLOWS[flow]}, porta ${packet.destinationPort}`,
    result: `${action === "allow" ? "Passou" : "Barrado"}: ${reason}.`,
    correct,
  };
}
