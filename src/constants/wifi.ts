import type { ColorToken, LegendItem } from "@/constants/colors"

/* ---- Joining the network ---- */

export const SSID = "Casa"
export const NETWORK_PASSWORDS = [
  { id: "weak", label: "sol12345 (fraca)", password: "sol12345" },
  { id: "strong", label: "trilho-nuvem-7-girafa (forte)", password: "trilho-nuvem-7-girafa" },
] as const
export type PasswordId = (typeof NETWORK_PASSWORDS)[number]["id"]
/** Limits of a WPA2 password, in characters. */
export const PASSWORD_LENGTH = { min: 8, max: 63 }
/** What people often choose, and Eva tries first. */
export const COMMON_PASSWORDS = ["12345678", "password", "qwertyui", "futebol1", "sol12345", "iloveyou"]

/** MAC addresses, with the bit of the ones made up locally. */
export const ROUTER_MAC = [0x02, 0x00, 0x00, 0x00, 0x00, 0x01]
export const LAPTOP_MAC = [0x02, 0x00, 0x00, 0x00, 0x00, 0x50]
/** Bytes of each random number of the handshake. */
export const NONCE_LENGTH = 32
/** Rounds of hashing between the password and the key, set by the standard to slow down guessing. */
export const KEY_ROUNDS = 4096
export const KEY_LENGTH = 32

export const JOIN_PHASES = [
  { id: "find", name: "Achar a rede" },
  { id: "introduce", name: "Apresentar-se" },
  { id: "key", name: "Combinar a chave" },
] as const
export type JoinPhase = (typeof JOIN_PHASES)[number]["id"]

export const JOIN_STEPS = [
  { id: "probe-request", phase: "find", name: "Procura", detail: "Para todos: alguma rede chamada Casa por aí?", broadcast: true },
  { id: "probe-response", phase: "find", name: "Resposta", detail: "Sou eu. Uso WPA2, e estas são as velocidades que aceito.", broadcast: false },
  { id: "auth-request", phase: "introduce", name: "Autenticação", detail: "Quero entrar. Apesar do nome, nada é provado aqui.", broadcast: false },
  { id: "auth-response", phase: "introduce", name: "Aceita", detail: "Aceito. No WPA2, este passo sempre dá certo.", broadcast: false },
  { id: "association-request", phase: "introduce", name: "Associação", detail: "Quero ser um dos seus. Estas são as minhas capacidades.", broadcast: false },
  { id: "association-response", phase: "introduce", name: "Associado", detail: "Você é o número 1 da minha lista. Falta provar que sabe a senha.", broadcast: false },
  { id: "key-1", phase: "key", name: "1 de 4", detail: "O roteador manda um número sorteado, às claras.", broadcast: false },
  { id: "key-2", phase: "key", name: "2 de 4", detail: "O notebook calcula a chave, manda o próprio número e uma assinatura feita com ela.", broadcast: false },
  { id: "key-3", phase: "key", name: "3 de 4", detail: "A assinatura confere. O roteador assina também e envia a chave do grupo, já cifrada.", broadcast: false },
  { id: "key-4", phase: "key", name: "4 de 4", detail: "Tudo certo. Daqui em diante, os dados vão cifrados.", broadcast: false },
] as const satisfies readonly { id: string, phase: JoinPhase, name: string, detail: string, broadcast: boolean }[]
export type JoinStepId = (typeof JOIN_STEPS)[number]["id"]

/* ---- Getting an address ---- */

export const DEVICES_AT_HOME = {
  laptop: { name: "Notebook", mac: "02:00:00:00:00:50" },
  phone: { name: "Celular", mac: "02:00:00:00:00:51" },
  tv: { name: "TV", mac: "02:00:00:00:00:52" },
  guest: { name: "Visita", mac: "02:00:00:00:00:53" },
} as const
export type DeviceId = keyof typeof DEVICES_AT_HOME
export const DEVICE_IDS = Object.keys(DEVICES_AT_HOME) as DeviceId[]

export const ROUTER_ADDRESS = "192.168.0.1"
/** Addresses that the router lends, one after the other. */
export const FIRST_ADDRESS = 100
export const addressAt = (position: number) => `192.168.0.${FIRST_ADDRESS + position}`
export const POOL_RANGE = { min: 2, max: 4 }
export const INITIAL_POOL = 3
/** Minutes. Real networks lend for hours or days. */
export const LEASE_TIME = 60
export const TIME_STEP = 30
/** Range that a computer picks from by itself when nobody answers (RFC 3927). */
export const SELF_ASSIGNED: Record<DeviceId, string> = {
  laptop: "169.254.80.12",
  phone: "169.254.17.203",
  tv: "169.254.141.9",
  guest: "169.254.33.77",
}

export type DhcpKind = "discover" | "offer" | "request" | "ack"
export const DHCP_NAMES: Record<DhcpKind, string> = {
  discover: "Descoberta",
  offer: "Oferta",
  request: "Pedido",
  ack: "Confirmação",
}

/* ---- Stage ---- */

export type AirKind = "open" | "key" | "ask" | "answer"
export const AIR_COLORS: Record<AirKind, ColorToken> = {
  open: "layer-link",
  key: "packet",
  ask: "packet",
  answer: "layer-network",
}
export const JOIN_LEGEND: readonly LegendItem[] = [
  { color: "layer-link", label: "Às claras" },
  { color: "packet", label: "Chave" },
]
export const DHCP_LEGEND: readonly LegendItem[] = [
  { color: "packet", label: "Aparelho pergunta" },
  { color: "layer-network", label: "Roteador responde" },
]
/** Seconds that a message stays in the air. */
export const AIR_TIME_ON_SCREEN = { min: 1, max: 1 }
