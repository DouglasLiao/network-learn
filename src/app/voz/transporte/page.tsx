import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import PlayoutLab from "@/components/voice/PlayoutLab"
import { VOICE_TABS } from "@/content/voice/voice-tabs"

export const metadata: Metadata = {
  title: "Voz: simulador de RTP",
  description: "Ajuste perda, variação e espera numa ligação e compare o RTP com o reenvio do TCP.",
}

export default function VoiceTransportPage() {
  return <LessonPage id="voz-transporte">{(missions) => <PlayoutLab missions={missions} tabs={VOICE_TABS} />}</LessonPage>
}
