import MailboxLab from "@/components/email/MailboxLab"
import LessonPage from "@/components/lesson/LessonPage"
import { mailboxTabs } from "@/content/email/mailbox-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("email-destino")

export default async function EmailArrivalPage() {
  const tabs = await mailboxTabs()
  return (
    <LessonPage id="email-destino" theme="email-mailbox">
      {(missions) => <MailboxLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
