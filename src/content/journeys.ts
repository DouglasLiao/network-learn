import { STOPS, type HeaderId, type Stop, type StopId } from "@/content/lessons"
import { PING_STOPS } from "@/content/ping/stops"

export type JourneyId = "pagina" | "ping"

export type Journey = {
  id: JourneyId
  /** What the reader follows, as offered by the menu. */
  name: string
  /** Completes "Ver ...", on the link from the same layer of another journey. */
  short: string
  href: "/" | "/ping"
  /** What the headers carry. */
  payload: string
  /** Headers that never exist in this journey, as opposed to the ones not there yet. */
  skipped: readonly HeaderId[]
  stops: readonly Stop[]
}

export const JOURNEYS: readonly Journey[] = [
  {
    id: "pagina",
    name: "Abrir uma página",
    short: "na página",
    href: "/",
    payload: "HTTP",
    skipped: [],
    stops: STOPS,
  },
  {
    id: "ping",
    name: "Dar um ping",
    short: "no ping",
    href: "/ping",
    payload: "ICMP",
    skipped: ["tcp"],
    stops: PING_STOPS,
  },
]

export const journeyById = (id: JourneyId) => JOURNEYS.find((journey) => journey.id === id) ?? JOURNEYS[0]

/** Journey that a stop belongs to. */
export const journeyOf = (stop: StopId) =>
  JOURNEYS.find(({ stops }) => stops.some(({ id }) => id === stop)) ?? JOURNEYS[0]
