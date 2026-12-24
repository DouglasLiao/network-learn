import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import FilterLab from "@/components/ping/FilterLab"
import { FILTER_TABS } from "@/content/ping/filter-tabs"

export const metadata: Metadata = {
  title: "Firewall para ICMP: o que bloquear",
  description: "Filtre o ICMP por tipo, segure uma inundação de pings e veja o que quebra quando os avisos da rede são barrados.",
}

export default function PingSecurityPage() {
  return <LessonPage id="ping-seguranca">{(missions) => <FilterLab missions={missions} tabs={FILTER_TABS} />}</LessonPage>
}
