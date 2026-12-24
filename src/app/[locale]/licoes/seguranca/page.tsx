import LessonPage from "@/components/lesson/LessonPage"
import SecurityLab from "@/components/security/SecurityLab"
import { SECURITY_TABS } from "@/content/security/tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("seguranca")

export default function SecurityPage() {
  return (
    <LessonPage id="seguranca">
      {(missions) => <SecurityLab missions={missions} tabs={SECURITY_TABS} />}
    </LessonPage>
  )
}
