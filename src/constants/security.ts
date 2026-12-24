import type { ColorToken } from "@/constants/colors"
import type { CipherId } from "@/engines/security/ciphers"
import type { FlowId, Settings } from "@/engines/security/perimeter"
import type { Action, DestinationFilter, PortFilter, Rule, SourceFilter } from "@/engines/security/policy"

/** The two experiments of the lesson. */
export const SECURITY_MODES = ["firewall", "ciphers"] as const
export type SecurityMode = (typeof SECURITY_MODES)[number]

/** Primes behind each pair of keys. Tiny, so that the numbers fit on the screen and anyone can break them. */
export const BOB_PRIMES = { p: 61, q: 53, e: 17 }
export const ALICE_PRIMES = { p: 67, q: 71, e: 13 }

export const CIPHERS: readonly CipherId[] = ["caesar", "public", "signature"]
export const MAX_MESSAGE_LENGTH = 32
export const CAESAR_RANGE = { min: 1, max: 25 }
export const INITIAL_CAESAR_KEY = 7
/** Seconds that a message takes to cross each of the two cables. */
export const COURIER_LEG_TIME = 1.1

export const CIPHER_LEGEND = [
  { color: "layer-network", id: "sealed" },
  { color: "danger", id: "copy" },
] as const satisfies readonly { color: ColorToken, id: string }[]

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

/** Choices of the form that adds a rule. */
export const ACTIONS: readonly Action[] = ["allow", "deny"]
export const SOURCES: readonly SourceFilter[] = ["any", "admin", "company"]
export const DESTINATIONS: readonly DestinationFilter[] = ["any", "server", "employee"]
export const PORTS: readonly PortFilter[] = ["any", 80, 443, 22, 5432]

export const SECURITY_LEGEND = [
  { color: "layer-network", id: "legitimate" },
  { color: "danger", id: "attack" },
] as const satisfies readonly { color: ColorToken, id: string }[]

/** The login as a TLS 1.3 record, sealed with AES-128-GCM and a random key. First 80 of 162 bytes. */
export const SEALED_LOGIN = `17 03 03 00 9d 52 0d c7 54 6a b4 79 9f d0 56 3f
19 0a 6b 82 fe a5 1d 12 ec b1 9c 24 c2 66 7f 86
92 ea 51 12 7c 3c d9 93 94 28 55 a7 64 8c 1a 27
9b 8a 6f 3f c5 26 df 27 08 94 b5 6e d7 33 de 4a
3f 60 0b fc 0c cf fe 39 95 e5 dc ff a2 01 69 e0 …`
