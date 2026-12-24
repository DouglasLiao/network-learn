import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import TalkLab from "@/components/voice/TalkLab"
import { TALK_TABS } from "@/content/voice/talk-tabs"

export const metadata: Metadata = {
  title: "Voz: simulador de espera adaptada",
  description: "Compare a espera fixa com a que segue a rede numa ligação que piora no meio, e disfarce os pacotes que faltam.",
}

export default function VoiceArrivalPage() {
  return <LessonPage id="voz-destino">{(missions) => <TalkLab missions={missions} tabs={TALK_TABS} />}</LessonPage>
}
