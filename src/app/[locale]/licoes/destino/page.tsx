import ArrivalLab from "@/components/arrival/ArrivalLab"
import LessonPage from "@/components/lesson/LessonPage"
import { ARRIVAL_TABS } from "@/content/arrival/tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("destino")

export default function ArrivalPage() {
  return (
    <LessonPage id="destino">
      {(missions) => <ArrivalLab missions={missions} tabs={ARRIVAL_TABS} />}
    </LessonPage>
  )
}
