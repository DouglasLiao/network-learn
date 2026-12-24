import LessonPage from "@/components/lesson/LessonPage"
import RoutingLab from "@/components/routing/RoutingLab"
import { routingTabs } from "@/content/routing/tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("rede")

export default async function NetworkPage() {
  const tabs = await routingTabs()
  return (
    <LessonPage id="rede" theme="routing">
      {(missions) => <RoutingLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
