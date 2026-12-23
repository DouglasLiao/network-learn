import { HEADERS } from "@/content/lessons"
import type { DeskState } from "@/lib/arrival/desk"
import { SERVER, type LayerId } from "@/lib/arrival/frame"

const HEADER_COLORS = Object.fromEntries(HEADERS.map(({ id, color }) => [id, color]))

export const LAYERS: Record<LayerId, { name: string, label: string, color: string }> = {
  eth: { name: "Enlace", label: "Ethernet", color: HEADER_COLORS.eth },
  ip: { name: "Rede", label: "IP", color: HEADER_COLORS.ip },
  tcp: { name: "Transporte", label: "TCP", color: HEADER_COLORS.tcp },
  http: { name: "Aplicação", label: "HTTP", color: "#ffb834" },
}

const SILENT = "O servidor descarta sem avisar. Sem o ACK, o TCP do cliente acaba reenviando."

/** What a real server does about each problem, by layer and field. */
const CONSEQUENCES: Record<string, string> = {
  "eth.destination": "A placa de rede ignora o quadro: ele é de outra máquina.",
  "eth.check": `Algum bit mudou no último cabo. ${SILENT}`,
  "ip.destination": "Este servidor não é roteador, então não repassa pacotes dos outros. Ele descarta.",
  "ip.check": `O cabeçalho IP mudou dentro de algum roteador. ${SILENT}`,
  "tcp.port": "Nenhum programa escuta nessa porta. O servidor responde com RST, que encerra a tentativa.",
  "tcp.sequence": `Esses dados já chegaram antes. O TCP joga fora a cópia e repete o ACK ${SERVER.nextSequence}.`,
  "tcp.check": `Os dados mudaram dentro de um roteador, onde o FCS não protege. ${SILENT}`,
  "http.path": "O pacote chegou perfeito, mas a página não existe. O servidor responde 404.",
  "http.host": "O HTTP/1.1 exige o Host. O servidor responde 400, pedido inválido.",
}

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
