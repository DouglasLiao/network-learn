import LessonPage from "@/components/lesson/LessonPage"
import SecurityLab from "@/components/security/SecurityLab"
import { securityTabs } from "@/content/security/tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("seguranca")

export default async function SecurityPage() {
  const tabs = await securityTabs()
  return (
    <LessonPage id="seguranca" theme="security">
      {(missions) => <SecurityLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
