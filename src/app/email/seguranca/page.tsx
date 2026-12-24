import type { Metadata } from "next"

import IdentityLab from "@/components/email/IdentityLab"
import LessonPage from "@/components/lesson/LessonPage"
import { IDENTITY_TABS } from "@/content/email/identity-tabs"

export const metadata: Metadata = {
  title: "E-mail: simulador de SPF, DKIM e DMARC",
  description: "Forje um remetente, encaminhe uma mensagem honesta e veja que provas o servidor de destino consegue conferir.",
}

export default function EmailSecurityPage() {
  return <LessonPage id="email-seguranca">{(missions) => <IdentityLab missions={missions} tabs={IDENTITY_TABS} />}</LessonPage>
}
