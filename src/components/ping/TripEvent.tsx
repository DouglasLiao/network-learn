import { useTranslations } from "next-intl"

import EventText from "@/components/lesson/EventText"
import type { bitsAt, Trip, TripSettings } from "@/engines/ping/trip"
import { useTripFormat } from "@/hooks/useTripFormat"

/** Which of the two parts weighs more, and what would help. */
function lessonOf({ medium, distance }: TripSettings, { transmission, propagation }: Trip) {
  if (transmission > propagation) return "transmission"
  if (transmission > propagation / 10) return "both"
  if (medium === "high") return "climb"
  return medium === "low" && distance >= 10_000 ? "vacuum" : "propagation"
}

type TripEventProps = {
  settings: TripSettings
  trip: Trip
  /** Where the bits are, while they travel. */
  bits: ReturnType<typeof bitsAt>
  finished: boolean
}

export default function TripEvent({ settings, trip, bits, finished }: TripEventProps) {
  const t = useTranslations("ping-trip.lab.events")
  const format = useTripFormat()

  if (finished) {
    return (
      <EventText name={t("finished", { time: format.time(trip.roundTrip) })} detail={t(lessonOf(settings, trip))} />
    )
  }
  if (bits) return <EventText name={t(bits.coming ? "coming" : "going")} detail={t("playing")} />
  return <EventText name={t("ready.title")} detail={t("ready.detail")} />
}
