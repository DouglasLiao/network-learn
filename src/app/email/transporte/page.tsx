import type { Metadata } from "next"

import RelayLab from "@/components/email/RelayLab"
import LessonPage from "@/components/lesson/LessonPage"
import { RELAY_TABS } from "@/content/email/relay-tabs"

export const metadata: Metadata = {
  title: "E-mail: simulador de conexões cortadas",
  description: "Corte a conexão entre dois servidores no meio do SMTP e veja por que a mensagem não se perde, mas pode chegar repetida.",
}

export default function EmailTransportPage() {
  return <LessonPage id="email-transporte">{(missions) => <RelayLab missions={missions} tabs={RELAY_TABS} />}</LessonPage>
}
