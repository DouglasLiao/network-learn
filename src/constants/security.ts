import type { LegendItem } from "@/constants/colors"
import type { CipherId } from "@/engines/security/ciphers"
import type { FlowId, Settings } from "@/engines/security/perimeter"
import type { Action, DestinationFilter, PortFilter, Rule, SourceFilter } from "@/engines/security/policy"

/** The two experiments of the lesson. */
export const SECURITY_MODES = [
  { id: "firewall", label: "Firewall" },
  { id: "ciphers", label: "Cifras" },
] as const
export type SecurityMode = (typeof SECURITY_MODES)[number]["id"]

/** Primes behind each pair of keys. Tiny, so that the numbers fit on the screen and anyone can break them. */
export const BOB_PRIMES = { p: 61, q: 53, e: 17 }
export const ALICE_PRIMES = { p: 67, q: 71, e: 13 }

export const CIPHERS: Record<CipherId, string> = {
  caesar: "César (chave combinada)",
  public: "Chave pública de Bob",
  signature: "Chave privada de Alice",
}
export const INITIAL_MESSAGE = "Encontro na ponte as 22h"
export const MAX_MESSAGE_LENGTH = 32
export const CAESAR_RANGE = { min: 1, max: 25 }
export const INITIAL_CAESAR_KEY = 7
/** Seconds that a message takes to cross each of the two cables. */
export const COURIER_LEG_TIME = 1.1

export const CIPHER_LEGEND: readonly LegendItem[] = [
  { color: "layer-network", label: "Mensagem cifrada" },
  { color: "danger", label: "Cópia de Eva" },
]

/** Hosts of the scenario. The company owns the server and the employee's computer. */
export const ADDRESSES = {
  visitor: "203.0.113.20",
  admin: "198.51.100.7",
  attacker: "203.0.113.66",
  site: "198.51.100.80",
  server: "192.0.2.10",
  employee: "192.0.2.25",
} as const

/** Port taken by the side that opens each connection. */
export const EPHEMERAL_PORT = 50_123

export const FLOW_SEQUENCE: readonly FlowId[] = [
  "login",
  "brute-force",
  "admin",
  "database",
  "browsing",
  "forged-reply",
]
/** Decisions in a row that cover every kind of packet: the sequence and the reply it brings. */
export const FULL_ROUND = FLOW_SEQUENCE.length + 1

/** Seconds between packets, to cross each cable, and that a dropped packet takes to fall out of sight. */
export const LAUNCH_INTERVAL = 1.5
export const LEG_TIME = 0.8
export const DROP_VISIBLE_FOR = 0.6

export const INITIAL_SETTINGS: Settings = {
  rules: [{ id: 1, action: "allow", source: "any", destination: "any", port: "any" }],
  stateful: false,
  webPort: 80,
}
export const INITIAL_DRAFT: Omit<Rule, "id"> = { action: "allow", source: "any", destination: "server", port: 443 }
export const MAX_RULES = 8
/** What a rule looks at in a packet. */
export const RULE_FIELDS = ["source", "destination", "port"] as const

export const ACTIONS: Record<Action, string> = { allow: "Permitir", deny: "Bloquear" }
export const SOURCES: Record<SourceFilter, string> = {
  any: "qualquer um",
  admin: "administrador",
  company: "empresa",
}
export const DESTINATIONS: Record<DestinationFilter, string> = {
  any: "qualquer lugar",
  server: "servidor",
  employee: "funcionário",
}
export const PORTS: readonly { value: PortFilter, label: string }[] = [
  { value: "any", label: "todas" },
  { value: 80, label: "80 (HTTP)" },
  { value: 443, label: "443 (HTTPS)" },
  { value: 22, label: "22 (SSH)" },
  { value: 5432, label: "5432 (banco)" },
]

export const FLOW_NAMES: Record<FlowId, string> = {
  login: "Visitante entrando no site",
  "brute-force": "Atacante tentando senhas de SSH",
  admin: "Administrador acessando por SSH",
  database: "Atacante procurando o banco de dados",
  browsing: "Funcionário abrindo outro site",
  "forged-reply": "Atacante fingindo ser uma resposta",
  reply: "Resposta do outro site ao funcionário",
}

export const SECURITY_LEGEND: readonly LegendItem[] = [
  { color: "layer-network", label: "Legítimo" },
  { color: "danger", label: "Ataque" },
]

export const HTTP_VIEW = `203.0.113.20 → 192.0.2.10, porta 80

POST /entrar HTTP/1.1
Host: loja.example
Content-Type: application/x-www-form-urlencoded
Content-Length: 26

usuario=ana&senha=girassol`

/** The same request as a TLS 1.3 record, sealed with AES-128-GCM and a random key. First 80 of 162 bytes. */
export const HTTPS_VIEW = `203.0.113.20 → 192.0.2.10, porta 443
Nome do site: loja.example

17 03 03 00 9d 52 0d c7 54 6a b4 79 9f d0 56 3f
19 0a 6b 82 fe a5 1d 12 ec b1 9c 24 c2 66 7f 86
92 ea 51 12 7c 3c d9 93 94 28 55 a7 64 8c 1a 27
9b 8a 6f 3f c5 26 df 27 08 94 b5 6e d7 33 de 4a
3f 60 0b fc 0c cf fe 39 95 e5 dc ff a2 01 69 e0 …`
