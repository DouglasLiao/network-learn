import LessonPage from "@/components/lesson/LessonPage"
import DiagnosisLab from "@/components/wifi/DiagnosisLab"
import { diagnosisTabs } from "@/content/wifi/diagnosis-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("wifi-destino")

export default async function WifiArrivalPage() {
  const tabs = await diagnosisTabs()
  return (
    <LessonPage id="wifi-destino" theme="wifi-diagnosis">
      {(missions) => <DiagnosisLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
