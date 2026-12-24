import type { ColorToken } from "@/constants/colors"

/** Protocol headers in the order they appear on the wire, outermost first. */
export const HEADERS = [
  { id: "eth", label: "Ethernet", color: "layer-link" },
  { id: "ip", label: "IP", color: "layer-network" },
  { id: "tcp", label: "TCP", color: "layer-transport" },
] as const satisfies readonly { id: string, label: string, color: ColorToken }[]

export type HeaderId = (typeof HEADERS)[number]["id"]

export type StopId =
  | "inicio"
  | "aplicacao"
  | "transporte"
  | "rede"
  | "enlace"
  | "fisica"
  | "seguranca"
  | "destino"
  // The pages of two journeys may be in the document at once, one of them hidden, so ids never repeat.
  | "ping-inicio"
  | "ping-pilha"
  | "ping-rede"
  | "ping-enlace"
  | "ping-fisica"
  | "ping-seguranca"
  | "ping-destino"
  | "wifi-inicio"
  | "wifi-fisica"
  | "wifi-enlace"
  | "wifi-seguranca"
  | "wifi-rede"
  | "wifi-destino"
  | "email-inicio"
  | "email-aplicacao"
  | "email-transporte"
  | "email-rede"
  | "email-seguranca"
  | "email-destino"
  | "voz-inicio"
  | "voz-aplicacao"
  | "voz-transporte"
  | "voz-rede"
  | "voz-seguranca"
  | "voz-destino"
  | "video-inicio"
  | "video-aplicacao"
  | "video-transporte"
  | "video-rede"
  | "video-seguranca"
  | "video-destino"
  | "vpn-inicio"
  | "vpn-aplicacao"
  | "vpn-transporte"
  | "vpn-rede"
  | "vpn-seguranca"
  | "vpn-destino"

/** Position of a stop in the path of the message. Its name comes from `common.layers`. */
export type LayerId = "inicio" | "pilha" | LessonSlug

/** What the headers carry. Its name comes from `common.payloads`. */
export type PayloadId =
  | "http" | "icmp" | "dhcp" | "dns" | "smtp" | "imap" | "rtp" | "sip"
  | "password" | "beacon" | "management" | "key" | "data"

/** Layers that depend on having an address and a connection already. */
type UpperSlug = "aplicacao" | "transporte"
type LessonSlug = "aplicacao" | "transporte" | "rede" | "enlace" | "fisica" | "seguranca" | "destino"

/** A mission with its texts, as a lab gets it. */
export type Mission = { id: string, goal: string, hint: string }

/** The texts of a stop, of its lesson and of its missions come from `stops.<id>`. */
export type Stop = {
  id: StopId
  layer: LayerId
  /** Headers wrapped around the application data at this point. */
  headers: readonly HeaderId[]
  /** What the headers carry, when it is not the usual of the journey. */
  payload?: PayloadId
  color: ColorToken
  /** Full lesson page, for the lessons that already have one. */
  explore?: {
    href:
      | `/licoes/${LessonSlug}`
      | `/${"ping" | "wifi"}/${Exclude<LessonSlug, UpperSlug>}`
      | `/${"email" | "voz" | "video" | "vpn"}/${Exclude<LessonSlug, "enlace" | "fisica">}`
    missions: readonly string[]
  }
}

export const INTRO: Stop = {
  id: "inicio",
  layer: "inicio",
  headers: ["eth", "ip", "tcp"],
  color: "ink",
}

/** Lesson order follows Kurose & Ross (top-down); depth follows Forouzan. */
export const LESSONS: readonly Stop[] = [
  {
    id: "aplicacao",
    layer: "aplicacao",
    headers: [],
    color: "layer-application",
    explore: {
      href: "/licoes/aplicacao",
      missions: ["aplicacao-atalho", "aplicacao-copia", "aplicacao-vencido"],
    },
  },
  {
    id: "transporte",
    layer: "transporte",
    headers: ["tcp"],
    color: "layer-transport",
    explore: {
      href: "/licoes/transporte",
      missions: ["tcp-aperto-de-mao", "tcp-retransmissao-rapida", "tcp-timeout"],
    },
  },
  {
    id: "rede",
    layer: "rede",
    headers: ["ip", "tcp"],
    color: "layer-network",
    explore: {
      href: "/licoes/rede",
      missions: ["rede-desvio", "rede-vetor", "rede-ttl"],
    },
  },
  {
    id: "enlace",
    layer: "enlace",
    headers: ["eth", "ip", "tcp"],
    color: "layer-link",
    explore: {
      href: "/licoes/enlace",
      missions: ["enlace-tabela", "enlace-corrompido", "enlace-colisao"],
    },
  },
  {
    id: "fisica",
    layer: "fisica",
    headers: ["eth", "ip", "tcp"],
    color: "layer-physical",
    explore: {
      href: "/licoes/fisica",
      missions: ["fisica-nyquist", "fisica-limite", "fisica-codigos"],
    },
  },
  {
    id: "seguranca",
    layer: "seguranca",
    headers: ["eth", "ip", "tcp"],
    color: "layer-security",
    explore: {
      href: "/licoes/seguranca",
      missions: ["seguranca-porta", "seguranca-cesar", "seguranca-chave-publica"],
    },
  },
  {
    id: "destino",
    layer: "destino",
    headers: [],
    color: "layer-destination",
    explore: {
      href: "/licoes/destino",
      missions: ["destino-entrega", "destino-ordem", "destino-metade"],
    },
  },
]

export const STOPS: readonly Stop[] = [INTRO, ...LESSONS]
