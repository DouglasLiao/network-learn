import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import RoutingLab from "@/components/routing/RoutingLab"
import { ROUTING_TABS } from "@/content/routing/tabs"

export const metadata: Metadata = {
  title: "Rede: simulador de roteamento",
  description: "Mude custos, derrube enlaces e compare Dijkstra com vetor de distâncias, laços e traceroute.",
}

export default function NetworkPage() {
  return (
    <LessonPage id="rede" tagline="Mude os enlaces e veja a rota se refazer.">
      {(missions) => <RoutingLab missions={missions} tabs={ROUTING_TABS} />}
    </LessonPage>
  )
}
