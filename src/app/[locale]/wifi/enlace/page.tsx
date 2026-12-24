import LessonPage from "@/components/lesson/LessonPage"
import JoinLab from "@/components/wifi/JoinLab"
import { joinTabs } from "@/content/wifi/join-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("wifi-enlace")

export default async function WifiLinkPage() {
  const tabs = await joinTabs()
  return (
    <LessonPage id="wifi-enlace" theme="wifi-join">
      {(missions) => <JoinLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
