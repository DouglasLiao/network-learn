import type { Metadata } from "next"

import MailboxLab from "@/components/email/MailboxLab"
import LessonPage from "@/components/lesson/LessonPage"
import { MAILBOX_TABS } from "@/content/email/mailbox-tabs"

export const metadata: Metadata = {
  title: "E-mail: simulador de IMAP e POP3",
  description: "Leia, arquive e apague mensagens em dois aparelhos e compare a caixa no servidor com a caixa baixada.",
}

export default function EmailArrivalPage() {
  return <LessonPage id="email-destino">{(missions) => <MailboxLab missions={missions} tabs={MAILBOX_TABS} />}</LessonPage>
}
