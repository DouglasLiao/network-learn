import type { Stop } from "@/content/lessons"

export const VPN_STOPS: readonly Stop[] = [
  {
    id: "vpn-inicio",
    layer: "inicio",
    headers: ["eth", "ip", "tcp"],
    color: "ink",
  },
  {
    id: "vpn-aplicacao",
    layer: "aplicacao",
    headers: [],
    color: "layer-application",
    explore: {
      href: "/vpn/aplicacao",
      missions: ["vpn-dois-enderecos", "vpn-vazamento", "vpn-dividido"],
    },
  },
  {
    id: "vpn-transporte",
    layer: "transporte",
    headers: ["tcp"],
    color: "layer-transport",
    explore: {
      href: "/vpn/transporte",
      missions: ["vpn-empate", "vpn-em-dobro", "vpn-colapso"],
    },
  },
  {
    id: "vpn-rede",
    layer: "rede",
    headers: ["eth", "ip", "tcp"],
    color: "layer-network",
    explore: {
      href: "/vpn/rede",
      missions: ["vpn-tunel", "vpn-desvio", "vpn-tamanho"],
    },
  },
  {
    id: "vpn-seguranca",
    layer: "seguranca",
    headers: ["eth", "ip", "tcp"],
    color: "layer-security",
    explore: {
      href: "/vpn/seguranca",
      missions: ["vpn-leitura", "vpn-repeticao", "vpn-janela"],
    },
  },
  {
    id: "vpn-destino",
    layer: "destino",
    headers: ["ip", "tcp"],
    color: "layer-destination",
    explore: {
      href: "/vpn/destino",
      missions: ["vpn-entrega", "vpn-intruso", "vpn-ultimo-trecho"],
    },
  },
]
