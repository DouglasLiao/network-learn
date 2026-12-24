import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import VoiceSecurityLab from "@/components/voice/VoiceSecurityLab"
import { VOICE_SECURITY_TABS } from "@/content/voice/security-tabs"

export const metadata: Metadata = {
  title: "Voz: simulador de NAT, STUN e SRTP",
  description: "Abra caminho para a voz por trás de um NAT e veja o que um espião descobre de uma ligação com e sem cifra.",
}

export default function VoiceSecurityPage() {
  return <LessonPage id="voz-seguranca">{(missions) => <VoiceSecurityLab missions={missions} tabs={VOICE_SECURITY_TABS} />}</LessonPage>
}
