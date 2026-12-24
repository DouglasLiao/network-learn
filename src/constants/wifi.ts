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

/* ---- Covering the house. Distances in meters, powers in dBm, losses in dB ---- */

export type Point = Readonly<{ x: number, z: number }>
export type Wall = Readonly<{ from: Point, to: Point }>

/** Where the notebook may be, in cells of one meter. The last three columns are the yard. */
export const FLOOR = { columns: 15, rows: 8 }
export const ACCESS_POINT: Point = { x: 1.5, z: 2.2 }
export const NEIGHBOR: Point = { x: 17.5, z: 2.2 }
/** All of brick. Doors and windows were left out. */
export const WALLS: readonly Wall[] = [
  { from: { x: 5, z: 0 }, to: { x: 5, z: 8 } },
  { from: { x: 9, z: 0 }, to: { x: 9, z: 8 } },
  { from: { x: 12, z: 0 }, to: { x: 12, z: 8 } },
  { from: { x: 5, z: 4 }, to: { x: 12, z: 4 } },
  { from: { x: 15, z: 0 }, to: { x: 15, z: 8 } },
]

/** Names of the places, each one up to a column and within its rows. */
export const ROOMS = [
  { name: "Sala", before: 5, rows: [0, 8] },
  { name: "Cozinha", before: 9, rows: [0, 4] },
  { name: "Quarto", before: 9, rows: [4, 8] },
  { name: "Banheiro", before: 12, rows: [0, 4] },
  { name: "Escritório", before: 12, rows: [4, 8] },
  { name: "Quintal", before: 15, rows: [0, 8] },
] as const

/**
 * `frequency` and `width` in MHz. A wall costs more as the frequency goes up; the values are typical of brick.
 * `subcarriers` are the ones that carry data in a channel of that width (802.11ac).
 */
export const BANDS = [
  { id: "2.4", label: "2,4 GHz", frequency: 2437, width: 20, wallLoss: 5, subcarriers: 52 },
  { id: "5", label: "5 GHz", frequency: 5210, width: 80, wallLoss: 10, subcarriers: 234 },
  { id: "6", label: "6 GHz", frequency: 6185, width: 160, wallLoss: 12, subcarriers: 468 },
] as const
export type BandId = (typeof BANDS)[number]["id"]

export const TRANSMIT_POWER = 20
/** How fast the signal fades with distance: 2 in free space, more among furniture and people. */
export const PATH_EXPONENT = 3
/** Thermal noise in 1 Hz, and what the receiver itself adds. */
export const NOISE = { density: -174, figure: 6 }
/** From here up, a radio understands another one in its channel, and waits for its turn. */
export const CARRIER_SENSE = -82
/** Seconds of each symbol. */
export const SYMBOL_TIME = 4e-6

/** From the slowest to the fastest. `snr` is the least that each one needs, in dB: usual values, not from the standard. */
export const MODULATIONS = [
  { name: "BPSK", points: 2, bits: 1, coding: [1, 2], snr: 2 },
  { name: "QPSK", points: 4, bits: 2, coding: [1, 2], snr: 5 },
  { name: "QPSK", points: 4, bits: 2, coding: [3, 4], snr: 9 },
  { name: "16-QAM", points: 16, bits: 4, coding: [1, 2], snr: 11 },
  { name: "16-QAM", points: 16, bits: 4, coding: [3, 4], snr: 15 },
  { name: "64-QAM", points: 64, bits: 6, coding: [2, 3], snr: 18 },
  { name: "64-QAM", points: 64, bits: 6, coding: [3, 4], snr: 20 },
  { name: "64-QAM", points: 64, bits: 6, coding: [5, 6], snr: 25 },
  { name: "256-QAM", points: 256, bits: 8, coding: [3, 4], snr: 29 },
] as const
export type Modulation = (typeof MODULATIONS)[number]

/** Channels of the 2.4 GHz band, 5 MHz apart. */
export const CHANNELS = { min: 1, max: 11, step: 5, first: 2412 }
export const NEIGHBOR_CHANNEL = 6
export const COVERAGE_START = { band: "2.4", channel: NEIGHBOR_CHANNEL, column: 6, row: 5 } as const
/** Mb/s to reach with a wall in the way. */
export const FAST_RATE = 550

export const MODULATION_COLORS: Record<Modulation["name"], ColorToken> = {
  "256-QAM": "done",
  "64-QAM": "chart-teal",
  "16-QAM": "packet",
  QPSK: "chart-orange",
  BPSK: "danger",
}
export const COVERAGE_LEGEND: readonly LegendItem[] = [
  ...Object.entries(MODULATION_COLORS).map(([label, color]) => ({ label, color })),
  { color: "scene-cable", label: "Sem ligação" },
]
/** Drawing area of the channels, in SVG units. */
export const SPECTRUM = { width: 380, height: 84, floor: 64, mine: 46, theirs: 30, slope: 5 }

/* ---- Privacy ---- */

export const PROTECTIONS = [
  { id: "open", label: "Aberta" },
  { id: "wpa2", label: "WPA2" },
  { id: "wpa3", label: "WPA3" },
] as const
export type ProtectionId = (typeof PROTECTIONS)[number]["id"]
/** Password of the network in the lesson. Whether it is easy to guess is a matter for another lesson. */
export const SHARED_PASSWORD = NETWORK_PASSWORDS[1].password

/** What the notebook sends. `inside` only the site can read, because of HTTPS. */
export const TRAFFIC = [
  { id: "dns", name: "Consulta DNS", text: "clube.example?", inside: null },
  { id: "http", name: "Site sem HTTPS", text: "POST /entrar senha=girassol", inside: null },
  { id: "https", name: "Site com HTTPS", text: "banco.example", inside: "senha=orquidea" },
] as const

/**
 * Group where the numbers of WPA3 live here: a prime p = 2q + 1. It has 63 bits, when the usual groups are as strong as
 * thousands of them.
 */
export const SAE_PRIME = "9223372036854771239"

export const PRIVACY_MODES = [
  { id: "recording", label: "Gravação" },
  { id: "twin", label: "Rede gêmea" },
] as const
export type PrivacyMode = (typeof PRIVACY_MODES)[number]["id"]
export type WiretapPlace = "laptop" | "router" | "twin" | "site"
export const WIRETAP_COLORS = { key: "layer-link", data: "packet", stolen: "danger" } as const satisfies Record<
  string,
  ColorToken
>
export const RECORDING_LEGEND: readonly LegendItem[] = [
  { color: WIRETAP_COLORS.key, label: "Entrada na rede" },
  { color: WIRETAP_COLORS.data, label: "Dados" },
  { color: "scene-cable", label: "Gravado, fechado" },
  { color: WIRETAP_COLORS.stolen, label: "Gravado, lido por Eva" },
]
export const TWIN_LEGEND: readonly LegendItem[] = [
  { color: WIRETAP_COLORS.key, label: "Entrada na rede" },
  { color: WIRETAP_COLORS.data, label: "Pedido" },
  { color: WIRETAP_COLORS.stolen, label: "Lido por Eva" },
]

export const TWIN_SITES = [
  { id: "http", label: "clube.example, sem HTTPS", host: "clube.example", secret: "senha=girassol" },
  { id: "https", label: "banco.example, com HTTPS", host: "banco.example", secret: "senha=orquidea" },
] as const
export type TwinSiteId = (typeof TWIN_SITES)[number]["id"]

/* ---- Connected, without internet ---- */

export const DIAGNOSIS_PLACES = {
  laptop: "Você",
  router: "Roteador",
  provider: "Provedor",
  outside: "Servidor de fora",
  site: "loja.example",
} as const
export type DiagnosisPlace = keyof typeof DIAGNOSIS_PLACES
export const OUTSIDE_ADDRESS = "203.0.113.9"
export const SITE = { name: "loja.example", address: "198.51.100.20" }
/** Nobody has this address. */
export const WRONG_GATEWAY = "192.168.0.254"

export const TESTS = [
  { id: "address", label: "Ver o endereço", command: "ipconfig" },
  { id: "router", label: "Ping no roteador", command: `ping ${ROUTER_ADDRESS}` },
  { id: "outside", label: "Ping para fora", command: `ping ${OUTSIDE_ADDRESS}` },
  { id: "name", label: "Perguntar o nome", command: `nslookup ${SITE.name}` },
  { id: "page", label: "Abrir a página", command: `curl http://${SITE.name}` },
] as const
export type TestId = (typeof TESTS)[number]["id"]

export const FAULTS = [
  { id: "dhcp", label: "Sem endereço do DHCP" },
  { id: "gateway", label: "Saída errada" },
  { id: "dns", label: "DNS fora do ar" },
  { id: "portal", label: "Portal de entrada" },
  { id: "provider", label: "Provedor fora do ar" },
  { id: "site", label: "Defeito no site" },
] as const
export type FaultId = (typeof FAULTS)[number]["id"]

/** Tests enough to tell any of the faults, when well chosen. */
export const FEW_TESTS = 2
/** Different faults to solve. */
export const FAULTS_TO_SOLVE = 3
/** Seconds that a packet takes from one place to the next. */
export const DIAGNOSIS_TIME_ON_SCREEN = { min: 0.55, max: 0.55 }
export const DIAGNOSIS_LEGEND: readonly LegendItem[] = [
  { color: "packet", label: "Pergunta" },
  { color: "layer-network", label: "Resposta" },
  { color: "danger", label: "Perdido" },
]
