import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import RoutingLab from "@/components/routing/RoutingLab"
import { ROUTING_TABS } from "@/content/routing/tabs"

export const metadata: Metadata = {
  title: "Rede no caminho da voz",
  description: "A voz atravessa os mesmos roteadores. Derrube um enlace e veja o caminho mudar.",
  // The same simulator as in the default journey.
  alternates: { canonical: "/licoes/rede" },
}

export default function VoiceNetworkPage() {
  return <LessonPage id="voz-rede">{(missions) => <RoutingLab missions={missions} tabs={ROUTING_TABS} />}</LessonPage>
}
