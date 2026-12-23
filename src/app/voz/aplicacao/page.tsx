import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import CallLab from "@/components/voice/CallLab"
import { CALL_TABS } from "@/content/voice/call-tabs"

export const metadata: Metadata = {
  title: "Voz: simulador de SIP",
  description: "Ligue pela internet, siga o convite até o telefone tocar e veja o que acontece quando ninguém pode atender.",
}

export default function VoiceApplicationPage() {
  return <LessonPage id="voz-aplicacao">{(missions) => <CallLab missions={missions} tabs={CALL_TABS} />}</LessonPage>
}
