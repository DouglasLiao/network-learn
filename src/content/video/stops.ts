import type { Stop } from "@/content/lessons"

export const VIDEO_STOPS: readonly Stop[] = [
  {
    id: "video-inicio",
    layer: "inicio",
    headers: ["eth", "ip", "tcp"],
    color: "ink",
  },
  {
    id: "video-aplicacao",
    layer: "aplicacao",
    headers: [],
    color: "layer-application",
    explore: {
      href: "/video/aplicacao",
      missions: ["video-trava", "video-adapta", "video-pulo"],
    },
  },
  {
    id: "video-transporte",
    layer: "transporte",
    headers: ["tcp"],
    color: "layer-transport",
    explore: {
      href: "/video/transporte",
      missions: ["video-desperdicio", "video-perto", "video-longe"],
    },
  },
  {
    id: "video-rede",
    layer: "rede",
    headers: ["ip", "tcp"],
    color: "layer-network",
    explore: {
      href: "/video/rede",
      missions: ["video-rede-copia", "video-rede-descarte", "video-rede-longe"],
    },
  },
  {
    id: "video-seguranca",
    layer: "seguranca",
    headers: ["eth", "ip", "tcp"],
    color: "layer-security",
    explore: {
      href: "/video/seguranca",
      missions: ["video-tamanhos-filme", "video-tamanhos-enchimento", "video-tamanhos-iguais"],
    },
  },
  {
    id: "video-destino",
    layer: "destino",
    headers: [],
    color: "layer-destination",
    explore: {
      href: "/video/destino",
      missions: ["video-quadros-ordem", "video-quadros-pulo", "video-quadros-estrago"],
    },
  },
]
