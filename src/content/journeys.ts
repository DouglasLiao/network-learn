import type { ColorToken } from "@/constants/colors"
import { EMAIL_STOPS } from "@/content/email/stops"
import { STOPS, type HeaderId, type Stop, type StopId } from "@/content/lessons"
import { PING_STOPS } from "@/content/ping/stops"
import { VIDEO_STOPS } from "@/content/video/stops"
import { VOICE_STOPS } from "@/content/voice/stops"
import { VPN_STOPS } from "@/content/vpn/stops"
import { WIFI_STOPS } from "@/content/wifi/stops"

export type JourneyId = "pagina" | "ping" | "wifi" | "email" | "voz" | "video" | "vpn"

export type Journey = {
  id: JourneyId
  /** What the reader follows, as offered by the menu. */
  name: string
  /** Completes "Ver ...", on the link from the same layer of another journey. */
  short: string
  href: "/" | "/ping" | "/wifi" | "/email" | "/voz" | "/video" | "/vpn"
  /** Background of the map and of the stage of every lesson, so that the reader knows where they are. */
  ground: ColorToken
  /** What the headers carry. */
  payload: string
  /** Headers that never exist in this journey, as opposed to the ones not there yet. */
  skipped: readonly HeaderId[]
  /** Names of the headers that are not the usual ones. */
  headerNames?: Partial<Record<HeaderId, string>>
  stops: readonly Stop[]
}

export const JOURNEYS: readonly Journey[] = [
  {
    id: "pagina",
    name: "Página",
    short: "na página",
    href: "/",
    ground: "night",
    payload: "HTTP",
    skipped: [],
    stops: STOPS,
  },
  {
    id: "ping",
    name: "Ping",
    short: "no ping",
    href: "/ping",
    ground: "map-ping-ground",
    payload: "ICMP",
    skipped: ["tcp"],
    stops: PING_STOPS,
  },
  {
    id: "wifi",
    name: "Wi-Fi",
    short: "no Wi-Fi",
    href: "/wifi",
    ground: "map-wifi-ground",
    payload: "DHCP",
    skipped: [],
    headerNames: { eth: "802.11", tcp: "UDP" },
    stops: WIFI_STOPS,
  },
  {
    id: "email",
    name: "E-mail",
    short: "no e-mail",
    href: "/email",
    ground: "map-email-ground",
    payload: "SMTP",
    skipped: [],
    stops: EMAIL_STOPS,
  },
  {
    id: "voz",
    name: "Voz",
    short: "na voz",
    href: "/voz",
    ground: "map-voice-ground",
    payload: "RTP",
    skipped: [],
    headerNames: { tcp: "UDP" },
    stops: VOICE_STOPS,
  },
  {
    id: "video",
    name: "Vídeo",
    short: "no vídeo",
    href: "/video",
    ground: "map-video-ground",
    payload: "HTTP",
    skipped: [],
    stops: VIDEO_STOPS,
  },
  {
    id: "vpn",
    name: "VPN",
    short: "na VPN",
    href: "/vpn",
    ground: "map-vpn-ground",
    payload: "Dados",
    skipped: [],
    headerNames: { eth: "IP+ESP" },
    stops: VPN_STOPS,
  },
]

export const journeyById = (id: JourneyId) => JOURNEYS.find((journey) => journey.id === id) ?? JOURNEYS[0]

/** Journey that a stop belongs to. */
export const journeyOf = (stop: StopId) =>
  JOURNEYS.find(({ stops }) => stops.some(({ id }) => id === stop)) ?? JOURNEYS[0]
