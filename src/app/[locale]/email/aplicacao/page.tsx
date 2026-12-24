import MailLab from "@/components/email/MailLab"
import LessonPage from "@/components/lesson/LessonPage"
import { EMAIL_TABS } from "@/content/email/tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("email-aplicacao")

export default function EmailApplicationPage() {
  return <LessonPage id="email-aplicacao">{(missions) => <MailLab missions={missions} tabs={EMAIL_TABS} />}</LessonPage>
}
