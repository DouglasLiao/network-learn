import LessonPage from "@/components/lesson/LessonPage"
import CoverageLab from "@/components/wifi/CoverageLab"
import { COVERAGE_TABS } from "@/content/wifi/coverage-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("wifi-fisica")

export default function WifiPhysicalPage() {
  return <LessonPage id="wifi-fisica">{(missions) => <CoverageLab missions={missions} tabs={COVERAGE_TABS} />}</LessonPage>
}
