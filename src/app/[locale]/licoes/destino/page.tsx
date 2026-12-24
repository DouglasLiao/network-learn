import ArrivalLab from "@/components/arrival/ArrivalLab"
import LessonPage from "@/components/lesson/LessonPage"
import { arrivalTabs } from "@/content/arrival/tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("destino")

export default async function ArrivalPage() {
  const tabs = await arrivalTabs()
  return (
    <LessonPage id="destino" theme="arrival">
      {(missions) => <ArrivalLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
