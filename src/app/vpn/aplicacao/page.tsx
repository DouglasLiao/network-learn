import type { Metadata } from "next"

import ApplicationLab from "@/components/application/ApplicationLab"
import LessonPage from "@/components/lesson/LessonPage"
import { APPLICATION_TABS } from "@/content/application/tabs"

export const metadata: Metadata = {
  title: "Aplicação por dentro da VPN",
  description: "Os programas não notam o túnel. Abra uma página e siga cada mensagem de DNS e HTTP.",
  // The same simulator as in the default journey.
  alternates: { canonical: "/licoes/aplicacao" },
}

export default function VpnApplicationPage() {
  return <LessonPage id="vpn-aplicacao">{(missions) => <ApplicationLab missions={missions} tabs={APPLICATION_TABS} />}</LessonPage>
}
