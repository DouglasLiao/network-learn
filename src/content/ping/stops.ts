import type { Stop } from "@/content/lessons"

export const PING_STOPS: readonly Stop[] = [
  {
    id: "ping-inicio",
    layer: "inicio",
    headers: ["eth", "ip"],
    color: "ink",
  },
  {
    id: "ping-pilha",
    layer: "pilha",
    headers: [],
    color: "layer-application",
  },
  {
    id: "ping-rede",
    layer: "rede",
    headers: ["ip"],
    color: "layer-network",
    explore: {
      href: "/ping/rede",
      missions: ["ping-ttl", "ping-rota", "ping-calado"],
    },
  },
  {
    id: "ping-enlace",
    layer: "enlace",
    headers: ["eth", "ip"],
    color: "layer-link",
    explore: {
      href: "/ping/enlace",
      missions: ["ping-arp-lembranca", "ping-arp-roteador", "ping-arp-desligada"],
    },
  },
  {
    id: "ping-fisica",
    layer: "fisica",
    headers: ["eth", "ip"],
    color: "layer-physical",
    explore: {
      href: "/ping/fisica",
      missions: ["ping-tempo-taxa", "ping-tempo-saida", "ping-tempo-continente"],
    },
  },
  {
    id: "ping-seguranca",
    layer: "seguranca",
    headers: ["eth", "ip"],
    color: "layer-security",
    explore: {
      href: "/ping/seguranca",
      missions: ["ping-filtro-trava", "ping-filtro-limite", "ping-filtro-equilibrio"],
    },
  },
  {
    id: "ping-destino",
    layer: "destino",
    headers: [],
    color: "layer-destination",
    explore: {
      href: "/ping/destino",
      missions: ["ping-resposta", "ping-soma", "ping-estranho"],
    },
  },
]
