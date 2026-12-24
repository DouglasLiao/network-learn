import LessonPage from "@/components/lesson/LessonPage"
import CoverageLab from "@/components/wifi/CoverageLab"
import { coverageTabs } from "@/content/wifi/coverage-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("wifi-fisica")

export default async function WifiPhysicalPage() {
  const tabs = await coverageTabs()
  return (
    <LessonPage id="wifi-fisica" theme="wifi-coverage">
      {(missions) => <CoverageLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
