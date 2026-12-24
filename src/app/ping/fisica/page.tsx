import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import TripLab from "@/components/ping/TripLab"
import { TRIP_TABS } from "@/content/ping/trip-tabs"

export const metadata: Metadata = {
  title: "Do que é feito o tempo do ping",
  description: "Mude a distância, a taxa e o caminho do ping, por fibra ou satélite, e separe a saída dos bits da viagem.",
}

export default function PingPhysicalPage() {
  return <LessonPage id="ping-fisica">{(missions) => <TripLab missions={missions} tabs={TRIP_TABS} />}</LessonPage>
}
