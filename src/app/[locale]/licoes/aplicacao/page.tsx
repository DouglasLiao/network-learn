import ApplicationLab from "@/components/application/ApplicationLab"
import LessonPage from "@/components/lesson/LessonPage"
import { applicationTabs } from "@/content/application/tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("aplicacao")

export default async function ApplicationPage() {
  const tabs = await applicationTabs()
  return (
    <LessonPage id="aplicacao" theme="application">
      {(missions) => <ApplicationLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
