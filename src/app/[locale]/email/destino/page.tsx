import MailboxLab from "@/components/email/MailboxLab"
import LessonPage from "@/components/lesson/LessonPage"
import { MAILBOX_TABS } from "@/content/email/mailbox-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("email-destino")

export default function EmailArrivalPage() {
  return <LessonPage id="email-destino">{(missions) => <MailboxLab missions={missions} tabs={MAILBOX_TABS} />}</LessonPage>
}
