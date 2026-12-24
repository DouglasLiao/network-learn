import type { LegendItem } from "@/constants/colors"
import type { Conditions } from "@/engines/arrival/page-load"

/** The two experiments of the lesson. */
export const ARRIVAL_MODES = [
  { id: "inspection", label: "Abrir o pacote" },
  { id: "timeline", label: "Linha do tempo" },
] as const
export type ArrivalMode = (typeof ARRIVAL_MODES)[number]["id"]

/** From the click to the page. */
export const STEP_IDS = ["dhcp", "arp", "dns", "tcp", "tls", "http"] as const
export type StepId = (typeof STEP_IDS)[number]
/** Order in which the pieces are offered to the reader. */
export const SHUFFLED_STEPS: readonly StepId[] = ["tls", "dns", "http", "arp", "tcp", "dhcp"]

export const STEPS: Record<StepId, { name: string, does: string, stack: string, needs: string }> = {
  dhcp: {
    name: "DHCP",
    does: "Ganha um endereço IP",
    stack: "DHCP, UDP, IP, Ethernet",
    needs: "",
  },
  arp: {
    name: "ARP",
    does: "Acha o MAC do roteador",
    stack: "ARP, Ethernet",
    needs: "Para perguntar pelo roteador, o computador precisa saber qual é o IP dele. Quem conta?",
  },
  dns: {
    name: "DNS",
    does: "Troca o nome pelo IP",
    stack: "DNS, UDP, IP, Ethernet",
    needs: "Aqui, o servidor DNS fica fora da rede local. O pacote precisa sair pelo roteador, e falta o MAC dele.",
  },
  tcp: {
    name: "TCP",
    does: "Abre a conexão",
    stack: "TCP, IP, Ethernet",
    needs: "Abrir conexão com quem? Ainda falta o IP do site.",
  },
  tls: {
    name: "TLS",
    does: "Combina a chave",
    stack: "TLS, TCP, IP, Ethernet",
    needs: "O TLS viaja dentro de uma conexão, e ela ainda não existe.",
  },
  http: {
    name: "HTTP",
    does: "Pede a página",
    stack: "HTTP, TLS, TCP, IP, Ethernet",
    needs: "O pedido vai cifrado, e a chave ainda não foi combinada.",
  },
}

/** Milliseconds: a round trip at home, a name looked up from the root, and the server preparing the page. */
export const LOCAL_ROUND_TRIP = 4
export const LOOKUP_TIME = 160
export const SERVER_TIME = 30

export const FIRST_VISIT: Conditions = { roundTrip: 100, joined: false, resolved: false, connected: false }
export const ROUND_TRIP_RANGE = { min: 10, max: 200, step: 10 }

export const TIMELINE_LEGEND: readonly LegendItem[] = [{ color: "packet", label: "Mensagem" }]
