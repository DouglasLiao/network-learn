import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import SecurityLab from "@/components/security/SecurityLab"
import { SECURITY_TABS } from "@/content/security/tabs"

export const metadata: Metadata = {
  title: "Segurança no caminho do Wi-Fi",
  description: "Quem está perto ouve tudo. Cifre mensagens e veja o que Eva consegue ler.",
  // The same simulator as in the default journey.
  alternates: { canonical: "/licoes/seguranca" },
}

export default function WifiSecurityPage() {
  return <LessonPage id="wifi-seguranca">{(missions) => <SecurityLab missions={missions} tabs={SECURITY_TABS} />}</LessonPage>
}
