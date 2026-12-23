import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import EchoLab from "@/components/ping/EchoLab"
import { ECHO_TABS } from "@/content/ping/echo-tabs"

export const metadata: Metadata = {
  title: "Ping: monte a resposta de eco",
  description: "Faça o papel do sistema operacional e transforme um pedido de eco ICMP em resposta, campo por campo.",
}

export default function PingArrivalPage() {
  return <LessonPage id="ping-destino">{(missions) => <EchoLab missions={missions} tabs={ECHO_TABS} />}</LessonPage>
}
