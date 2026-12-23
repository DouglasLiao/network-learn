import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import SecurityLab from "@/components/security/SecurityLab"
import { SECURITY_TABS } from "@/content/security/tabs"

export const metadata: Metadata = {
  title: "Segurança no caminho do vídeo",
  description: "O que se vê de um vídeo cifrado? Cifre, intercepte e escreva as regras de um firewall.",
  // The same simulator as in the default journey.
  alternates: { canonical: "/licoes/seguranca" },
}

export default function VideoSecurityPage() {
  return <LessonPage id="video-seguranca">{(missions) => <SecurityLab missions={missions} tabs={SECURITY_TABS} />}</LessonPage>
}
