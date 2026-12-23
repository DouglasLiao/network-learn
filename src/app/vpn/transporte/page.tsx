import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import TransportLab from "@/components/transport/TransportLab"
import { TRANSPORT_TABS } from "@/content/transport/tabs"

export const metadata: Metadata = {
  title: "Transporte por dentro da VPN",
  description: "A conexão atravessa o túnel sem vê-lo. Perca segmentos e veja o TCP reagir.",
  // The same simulator as in the default journey.
  alternates: { canonical: "/licoes/transporte" },
}

export default function VpnTransportPage() {
  return <LessonPage id="vpn-transporte">{(missions) => <TransportLab missions={missions} tabs={TRANSPORT_TABS} />}</LessonPage>
}
