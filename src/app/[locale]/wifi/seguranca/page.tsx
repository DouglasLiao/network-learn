import LessonPage from "@/components/lesson/LessonPage"
import PrivacyLab from "@/components/wifi/PrivacyLab"
import { privacyTabs } from "@/content/wifi/privacy-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("wifi-seguranca")

export default async function WifiSecurityPage() {
  const tabs = await privacyTabs()
  return (
    <LessonPage id="wifi-seguranca" theme="wifi-privacy">
      {(missions) => <PrivacyLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
