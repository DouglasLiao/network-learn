import type { Stop } from "@/content/lessons"

export const VOICE_STOPS: readonly Stop[] = [
  {
    id: "voz-inicio",
    layer: "inicio",
    headers: ["eth", "ip", "tcp"],
    color: "ink",
  },
  {
    id: "voz-aplicacao",
    layer: "aplicacao",
    headers: [],
    payload: "sip",
    color: "layer-application",
    explore: {
      href: "/voz/aplicacao",
      missions: ["voz-atender", "voz-mudou", "voz-formato"],
    },
  },
  {
    id: "voz-transporte",
    layer: "transporte",
    headers: ["tcp"],
    color: "layer-transport",
    explore: {
      href: "/voz/transporte",
      missions: ["voz-limpa", "voz-copia", "voz-tcp"],
    },
  },
  {
    id: "voz-rede",
    layer: "rede",
    headers: ["ip", "tcp"],
    color: "layer-network",
    explore: {
      href: "/voz/rede",
      missions: ["voz-rede-variacao", "voz-rede-prioridade", "voz-rede-metade"],
    },
  },
  {
    id: "voz-seguranca",
    layer: "seguranca",
    headers: ["eth", "ip", "tcp"],
    color: "layer-security",
    explore: {
      href: "/voz/seguranca",
      missions: ["voz-seguranca-caminho", "voz-seguranca-repasse", "voz-seguranca-ritmo"],
    },
  },
  {
    id: "voz-destino",
    layer: "destino",
    headers: [],
    color: "layer-destination",
    explore: {
      href: "/voz/destino",
      missions: ["voz-destino-fixa", "voz-destino-adaptada", "voz-destino-disfarce"],
    },
  },
]
