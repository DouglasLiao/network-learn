import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import SecurityLab from "@/components/security/SecurityLab"
import { SECURITY_TABS } from "@/content/security/tabs"

export const metadata: Metadata = {
  title: "Segurança no caminho do e-mail",
  description: "Assinaturas provam quem mandou a mensagem. Cifre, assine e escreva as regras de um firewall.",
  // The same simulator as in the default journey.
  alternates: { canonical: "/licoes/seguranca" },
}

export default function EmailSecurityPage() {
  return <LessonPage id="email-seguranca">{(missions) => <SecurityLab missions={missions} tabs={SECURITY_TABS} />}</LessonPage>
}
