import type { ColorToken, LegendItem } from "@/constants/colors"

/** What the server knows about itself and about the connection. */
export const SERVER = {
  mac: "02:00:00:00:00:50",
  ip: "192.0.2.10",
  port: 80,
  host: "loja.example",
  paths: ["/", "/foto.jpg"],
  nextSequence: 1001,
} as const

export const DEFECTS = [
  "none",
  "frame-check",
  "closed-port",
  "missing-page",
  "other-machine",
  "header-checksum",
  "duplicate",
  "other-address",
  "missing-host",
  "segment-checksum",
] as const
export type Defect = (typeof DEFECTS)[number]

/** From the outside in, which is how the server opens them. */
export const LAYER_ORDER = ["eth", "ip", "tcp", "http"] as const
export type LayerId = (typeof LAYER_ORDER)[number]

export const LAYERS: Record<LayerId, { name: string, label: string, color: ColorToken }> = {
  eth: { name: "Enlace", label: "Ethernet", color: "layer-link" },
  ip: { name: "Rede", label: "IP", color: "layer-network" },
  tcp: { name: "Transporte", label: "TCP", color: "layer-transport" },
  http: { name: "Aplicação", label: "HTTP", color: "layer-application" },
}
export const ARRIVAL_LEGEND: readonly LegendItem[] = LAYER_ORDER.map((id) => ({
  color: LAYERS[id].color,
  label: LAYERS[id].name,
}))

/** Bytes of each header, without options, and of the frame check at the end. */
export const ETH_SIZE = 14
export const IP_SIZE = 20
export const TCP_SIZE = 20
export const FCS_SIZE = 4

/** Right answers in a row that complete the mission. */
export const STREAK_GOAL = 5
/** Bytes in each line of the dump. */
export const BYTES_PER_ROW = 16

const SILENT = "O servidor descarta sem avisar. Sem o ACK, o TCP do cliente acaba reenviando."

/** What a real server does about each problem, by layer and field. */
export const CONSEQUENCES: Record<string, string> = {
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
