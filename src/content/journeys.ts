import { STOPS, type HeaderId, type Stop, type StopId } from "@/content/lessons"
import { PING_STOPS } from "@/content/ping/stops"
import { WIFI_STOPS } from "@/content/wifi/stops"

export type JourneyId = "pagina" | "ping" | "wifi"

export type Journey = {
  id: JourneyId
  /** What the reader follows, as offered by the menu. */
  name: string
  /** Completes "Ver ...", on the link from the same layer of another journey. */
  short: string
  href: "/" | "/ping" | "/wifi"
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
    name: "Uma página",
    short: "na página",
    href: "/",
    payload: "HTTP",
    skipped: [],
    stops: STOPS,
  },
  {
    id: "ping",
    name: "Um ping",
    short: "no ping",
    href: "/ping",
    payload: "ICMP",
    skipped: ["tcp"],
    stops: PING_STOPS,
  },
  {
    id: "wifi",
    name: "O Wi-Fi",
    short: "no Wi-Fi",
    href: "/wifi",
    payload: "DHCP",
    skipped: [],
    headerNames: { eth: "802.11", tcp: "UDP" },
    stops: WIFI_STOPS,
  },
]

export const journeyById = (id: JourneyId) => JOURNEYS.find((journey) => journey.id === id) ?? JOURNEYS[0]

/** Journey that a stop belongs to. */
export const journeyOf = (stop: StopId) =>
  JOURNEYS.find(({ stops }) => stops.some(({ id }) => id === stop)) ?? JOURNEYS[0]
