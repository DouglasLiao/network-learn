import type { Stop } from "@/content/lessons"

/** In the order in which things happen, which here goes from the bottom up. */
export const WIFI_STOPS: readonly Stop[] = [
  {
    id: "wifi-inicio",
    layer: "inicio",
    headers: ["eth"],
    payload: "password",
    color: "ink",
  },
  {
    id: "wifi-fisica",
    layer: "fisica",
    headers: ["eth"],
    payload: "beacon",
    color: "layer-physical",
    explore: {
      href: "/wifi/fisica",
      missions: ["wifi-longe", "wifi-perto", "wifi-canal"],
    },
  },
  {
    id: "wifi-enlace",
    layer: "enlace",
    headers: ["eth"],
    payload: "management",
    color: "layer-link",
    explore: {
      href: "/wifi/enlace",
      missions: ["wifi-entrar", "wifi-recusa", "wifi-lista"],
    },
  },
  {
    id: "wifi-seguranca",
    layer: "seguranca",
    headers: ["eth"],
    payload: "key",
    color: "layer-security",
    explore: {
      href: "/wifi/seguranca",
      missions: ["wifi-gravacao", "wifi-sigilo", "wifi-gemea"],
    },
  },
  {
    id: "wifi-rede",
    layer: "rede",
    headers: ["eth", "ip", "tcp"],
    color: "layer-network",
    explore: {
      href: "/wifi/rede",
      missions: ["wifi-endereco", "wifi-volta", "wifi-esgotado"],
    },
  },
  {
    id: "wifi-destino",
    layer: "destino",
    headers: ["eth", "ip", "tcp"],
    payload: "dns",
    color: "layer-destination",
    explore: {
      href: "/wifi/destino",
      missions: ["wifi-prova", "wifi-dois-testes", "wifi-tres-defeitos"],
    },
  },
]
