import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import SecurityLab from "@/components/security/SecurityLab"
import { SECURITY_TABS } from "@/content/security/tabs"

export const metadata: Metadata = {
  title: "Segurança no caminho do ping",
  description: "Firewalls costumam descartar pings. Escreva as regras de um e veja o que passa.",
  // The same simulator as in the default journey.
  alternates: { canonical: "/licoes/seguranca" },
}

export default function PingSecurityPage() {
  return <LessonPage id="ping-seguranca">{(missions) => <SecurityLab missions={missions} tabs={SECURITY_TABS} />}</LessonPage>
}
