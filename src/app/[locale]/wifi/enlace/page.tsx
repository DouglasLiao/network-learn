import LessonPage from "@/components/lesson/LessonPage"
import JoinLab from "@/components/wifi/JoinLab"
import { JOIN_TABS } from "@/content/wifi/join-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("wifi-enlace")

export default function WifiLinkPage() {
  return <LessonPage id="wifi-enlace">{(missions) => <JoinLab missions={missions} tabs={JOIN_TABS} />}</LessonPage>
}
