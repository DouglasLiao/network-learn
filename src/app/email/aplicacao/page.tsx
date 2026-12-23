import type { Metadata } from "next"

import MailLab from "@/components/email/MailLab"
import LessonPage from "@/components/lesson/LessonPage"
import { EMAIL_TABS } from "@/content/email/tabs"

export const metadata: Metadata = {
  title: "E-mail: simulador de SMTP",
  description: "Envie mensagens entre dois servidores, derrube um deles e veja a fila tentar de novo até entregar ou desistir.",
}

export default function EmailApplicationPage() {
  return <LessonPage id="email-aplicacao">{(missions) => <MailLab missions={missions} tabs={EMAIL_TABS} />}</LessonPage>
}
