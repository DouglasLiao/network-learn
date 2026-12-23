import type { Metadata } from "next"

import ArrivalLab from "@/components/arrival/ArrivalLab"
import LessonPage from "@/components/lesson/LessonPage"
import { ARRIVAL_TABS } from "@/content/arrival/tabs"

export const metadata: Metadata = {
  title: "Destino no caminho do Wi-Fi",
  description: "Monte a linha do tempo que começa no DHCP e termina na página.",
  // The same simulator as in the default journey.
  alternates: { canonical: "/licoes/destino" },
}

export default function WifiArrivalPage() {
  return <LessonPage id="wifi-destino">{(missions) => <ArrivalLab missions={missions} tabs={ARRIVAL_TABS} />}</LessonPage>
}
