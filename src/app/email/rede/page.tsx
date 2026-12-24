import type { Metadata } from "next"

import ExchangerLab from "@/components/email/ExchangerLab"
import LessonPage from "@/components/lesson/LessonPage"
import { ROUTE_TABS } from "@/content/email/route-tabs"

export const metadata: Metadata = {
  title: "E-mail: simulador de registros MX",
  description: "Mude prioridades, derrube servidores e apague os registros MX de um domínio para ver a que endereço a mensagem vai.",
}

export default function EmailNetworkPage() {
  return <LessonPage id="email-rede">{(missions) => <ExchangerLab missions={missions} tabs={ROUTE_TABS} />}</LessonPage>
}
