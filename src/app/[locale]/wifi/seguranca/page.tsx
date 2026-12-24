import LessonPage from "@/components/lesson/LessonPage"
import PrivacyLab from "@/components/wifi/PrivacyLab"
import { PRIVACY_TABS } from "@/content/wifi/privacy-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("wifi-seguranca")

export default function WifiSecurityPage() {
  return <LessonPage id="wifi-seguranca">{(missions) => <PrivacyLab missions={missions} tabs={PRIVACY_TABS} />}</LessonPage>
}
