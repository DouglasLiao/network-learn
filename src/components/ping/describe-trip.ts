import { TRIP_DISTANCES, TRIP_MEDIA, TRIP_RATES } from "@/constants/ping"
import type { Trip, TripSettings } from "@/engines/ping/trip"

import type { Description } from "./describe"

export const formatTime = (milliseconds: number) =>
  milliseconds < 1
    ? `${(milliseconds * 1000).toLocaleString("pt-BR", { maximumSignificantDigits: 3 })} µs`
    : `${milliseconds.toLocaleString("pt-BR", { maximumFractionDigits: milliseconds < 100 ? 1 : 0 })} ms`

/** Three digits that matter. */
const formatLength = (kilometers: number) =>
  kilometers < 1
    ? `${kilometers * 1000} m`
    : `${kilometers.toLocaleString("pt-BR", { maximumSignificantDigits: 3 })} km`

export const mediumName = (medium: TripSettings["medium"]) => TRIP_MEDIA.find(({ id }) => id === medium)?.label ?? ""
export const rateName = (rate: number) => TRIP_RATES.find((option) => option.rate === rate)?.label ?? ""
export const groundName = (distance: number) => TRIP_DISTANCES.find(({ km }) => km === distance)?.label ?? ""

export const describeWay = ({ medium }: TripSettings, { length }: Trip) =>
  medium === "fiber" ? `${formatLength(length)} de fibra` : `${formatLength(length)}, subida e descida incluídas`

/** Which of the two parts weighs more, and what would help. */
export function describeTrip({ medium, distance }: TripSettings, { transmission, propagation, roundTrip }: Trip): Description {
  const title = `O ping levou ${formatTime(roundTrip)}`
  if (transmission > propagation) {
    return {
      title,
      detail: "Pôr os bits no meio demorou mais que a viagem. Aqui, uma taxa maior ou um pacote menor baixa o tempo.",
    }
  }
  if (medium === "high") {
    return {
      title,
      detail: "Quase tudo é subir e descer 36 mil km, na ida e na volta. A distância no chão nem aparece na conta.",
    }
  }
  if (transmission > propagation / 10) {
    return { title, detail: "A viagem pesa mais, mas os bits ainda demoram a sair. Uma taxa maior ajuda um pouco." }
  }
  return {
    title,
    detail:
      medium === "low" && distance >= 10_000
        ? "Quase tudo é viagem. O caminho é mais longo que o da fibra, mas no vácuo a luz é 50% mais rápida."
        : "Quase tudo é viagem. Uma taxa maior não ajuda: os bits saem mais depressa, mas não andam mais depressa.",
  }
}
