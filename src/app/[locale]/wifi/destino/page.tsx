import LessonPage from "@/components/lesson/LessonPage"
import DiagnosisLab from "@/components/wifi/DiagnosisLab"
import { DIAGNOSIS_TABS } from "@/content/wifi/diagnosis-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("wifi-destino")

export default function WifiArrivalPage() {
  return <LessonPage id="wifi-destino">{(missions) => <DiagnosisLab missions={missions} tabs={DIAGNOSIS_TABS} />}</LessonPage>
}
