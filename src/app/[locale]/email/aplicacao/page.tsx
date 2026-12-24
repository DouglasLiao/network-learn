import MailLab from "@/components/email/MailLab"
import LessonPage from "@/components/lesson/LessonPage"
import { mailTabs } from "@/content/email/tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("email-aplicacao")

export default async function EmailApplicationPage() {
  const tabs = await mailTabs()
  return (
    <LessonPage id="email-aplicacao" theme="email-mail">
      {(missions) => <MailLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
