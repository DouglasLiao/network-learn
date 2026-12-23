import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import SecurityLab from "@/components/security/SecurityLab"
import { SECURITY_TABS } from "@/content/security/tabs"

export const metadata: Metadata = {
  title: "Segurança no caminho da voz",
  description: "Uma ligação sem cifra pode ser ouvida no caminho. Cifre e escreva as regras de um firewall.",
  // The same simulator as in the default journey.
  alternates: { canonical: "/licoes/seguranca" },
}

export default function VoiceSecurityPage() {
  return <LessonPage id="voz-seguranca">{(missions) => <SecurityLab missions={missions} tabs={SECURITY_TABS} />}</LessonPage>
}
