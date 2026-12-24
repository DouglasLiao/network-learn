import type { Stop } from "@/content/lessons"

export const EMAIL_STOPS: readonly Stop[] = [
  {
    id: "email-inicio",
    layer: "inicio",
    headers: ["eth", "ip", "tcp"],
    color: "ink",
  },
  {
    id: "email-aplicacao",
    layer: "aplicacao",
    headers: [],
    color: "layer-application",
    explore: {
      href: "/email/aplicacao",
      missions: ["email-entrega", "email-fila", "email-devolucao"],
    },
  },
  {
    id: "email-transporte",
    layer: "transporte",
    headers: ["tcp"],
    color: "layer-transport",
    explore: {
      href: "/email/transporte",
      missions: ["email-corte-cedo", "email-duplicada", "email-corte-tardio"],
    },
  },
  {
    id: "email-rede",
    layer: "rede",
    headers: ["ip", "tcp"],
    color: "layer-network",
    explore: {
      href: "/email/rede",
      missions: ["email-reserva", "email-empate", "email-sem-mx"],
    },
  },
  {
    id: "email-seguranca",
    layer: "seguranca",
    headers: ["eth", "ip", "tcp"],
    color: "layer-security",
    explore: {
      href: "/email/seguranca",
      missions: ["email-falsa-barrada", "email-encaminhada", "email-honesta-barrada"],
    },
  },
  {
    id: "email-destino",
    layer: "destino",
    headers: ["eth", "ip", "tcp"],
    payload: "imap",
    color: "layer-destination",
    explore: {
      href: "/email/destino",
      missions: ["email-duas-telas", "email-sem-rede", "email-sumiu"],
    },
  },
]
