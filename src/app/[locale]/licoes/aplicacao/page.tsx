import ApplicationLab from "@/components/application/ApplicationLab"
import LessonPage from "@/components/lesson/LessonPage"
import { APPLICATION_TABS } from "@/content/application/tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("aplicacao")

export default function ApplicationPage() {
  return (
    <LessonPage id="aplicacao">
      {(missions) => <ApplicationLab missions={missions} tabs={APPLICATION_TABS} />}
    </LessonPage>
  )
}
