import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import PingLab from "@/components/ping/PingLab"
import { PING_TABS } from "@/content/ping/tabs"

export const metadata: Metadata = {
  title: "Ping: simulador de ICMP e traceroute",
  description: "Envie pings, limite o TTL, trace a rota e descubra por que o silêncio não quer dizer fora do ar.",
}

export default function PingNetworkPage() {
  return <LessonPage id="ping-rede">{(missions) => <PingLab missions={missions} tabs={PING_TABS} />}</LessonPage>
}
