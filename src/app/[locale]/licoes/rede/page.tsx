import LessonPage from "@/components/lesson/LessonPage"
import RoutingLab from "@/components/routing/RoutingLab"
import { ROUTING_TABS } from "@/content/routing/tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("rede")

export default function NetworkPage() {
  return (
    <LessonPage id="rede">
      {(missions) => <RoutingLab missions={missions} tabs={ROUTING_TABS} />}
    </LessonPage>
  )
}
