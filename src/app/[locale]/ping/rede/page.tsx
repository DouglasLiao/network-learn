import LessonPage from "@/components/lesson/LessonPage"
import PingLab from "@/components/ping/PingLab"
import { pingTabs } from "@/content/ping/tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("ping-rede")

export default async function PingNetworkPage() {
  const tabs = await pingTabs()

  return (
    <LessonPage id="ping-rede" theme="ping-path">
      {(missions) => <PingLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
