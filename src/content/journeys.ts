import type { ColorToken } from "@/constants/colors"
import { EMAIL_STOPS } from "@/content/email/stops"
import { STOPS, type HeaderId, type PayloadId, type Stop, type StopId } from "@/content/lessons"
import { PING_STOPS } from "@/content/ping/stops"
import { VIDEO_STOPS } from "@/content/video/stops"
import { VOICE_STOPS } from "@/content/voice/stops"
import { VPN_STOPS } from "@/content/vpn/stops"
import { WIFI_STOPS } from "@/content/wifi/stops"

export type JourneyId = "pagina" | "ping" | "wifi" | "email" | "voz" | "video" | "vpn"

/** The names of a journey come from `common.journeys`. */
export type Journey = {
  id: JourneyId
  href: "/" | "/ping" | "/wifi" | "/email" | "/voz" | "/video" | "/vpn"
  /** Background of the map and of the stage of every lesson, so that the reader knows where they are. */
  ground: ColorToken
  /** What the headers carry. */
  payload: PayloadId
  /** Headers that never exist in this journey, as opposed to the ones not there yet. */
  skipped: readonly HeaderId[]
  /** Names of the headers that are not the usual ones. */
  headerNames?: Partial<Record<HeaderId, string>>
  stops: readonly Stop[]
}

export const JOURNEYS: readonly Journey[] = [
  {
    id: "pagina",
    href: "/",
    ground: "night",
    payload: "http",
    skipped: [],
    stops: STOPS,
  },
  {
    id: "ping",
    href: "/ping",
    ground: "map-ping-ground",
    payload: "icmp",
    skipped: ["tcp"],
    stops: PING_STOPS,
  },
  {
    id: "wifi",
    href: "/wifi",
    ground: "map-wifi-ground",
    payload: "dhcp",
    skipped: [],
    headerNames: { eth: "802.11", tcp: "UDP" },
    stops: WIFI_STOPS,
  },
  {
    id: "email",
    href: "/email",
    ground: "map-email-ground",
    payload: "smtp",
    skipped: [],
    stops: EMAIL_STOPS,
  },
  {
    id: "voz",
    href: "/voz",
    ground: "map-voice-ground",
    payload: "rtp",
    skipped: [],
    headerNames: { tcp: "UDP" },
    stops: VOICE_STOPS,
  },
  {
    id: "video",
    href: "/video",
    ground: "map-video-ground",
    payload: "http",
    skipped: [],
    stops: VIDEO_STOPS,
  },
  {
    id: "vpn",
    href: "/vpn",
    ground: "map-vpn-ground",
    payload: "data",
    skipped: [],
    headerNames: { eth: "IP+ESP" },
    stops: VPN_STOPS,
  },
]

export const journeyById = (id: JourneyId) => JOURNEYS.find((journey) => journey.id === id) ?? JOURNEYS[0]

/** Journey that a stop belongs to. */
export const journeyOf = (stop: StopId) =>
  JOURNEYS.find(({ stops }) => stops.some(({ id }) => id === stop)) ?? JOURNEYS[0]
