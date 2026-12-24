import LessonPage from "@/components/lesson/LessonPage"
import PingLab from "@/components/ping/PingLab"
import { PING_TABS } from "@/content/ping/tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("ping-rede")

export default function PingNetworkPage() {
  return <LessonPage id="ping-rede">{(missions) => <PingLab missions={missions} tabs={PING_TABS} />}</LessonPage>
}
