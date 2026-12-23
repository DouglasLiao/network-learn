import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import SecurityLab from "@/components/security/SecurityLab"
import { SECURITY_TABS } from "@/content/security/tabs"

export const metadata: Metadata = {
  title: "Segurança: simulador de firewall e cifras",
  description: "Monte as regras de um firewall, quebre uma cifra e use chave pública entre Alice e Bob.",
}

export default function SecurityPage() {
  return (
    <LessonPage id="seguranca" tagline="Barre ataques no firewall e esconda mensagens de Eva.">
      {(missions) => <SecurityLab missions={missions} tabs={SECURITY_TABS} />}
    </LessonPage>
  )
}
