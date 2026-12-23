import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import TransportLab from "@/components/transport/TransportLab"
import { TRANSPORT_TABS } from "@/content/transport/tabs"

export const metadata: Metadata = {
  title: "Transporte: simulador de TCP",
  description: "Abra uma conexão, envie um arquivo, perca segmentos e veja como o TCP ajusta a janela de envio.",
}

export default function TransportPage() {
  return (
    <LessonPage id="transporte" tagline="Abra a conexão, perca segmentos e veja o TCP reagir.">
      {(missions) => <TransportLab missions={missions} tabs={TRANSPORT_TABS} />}
    </LessonPage>
  )
}
