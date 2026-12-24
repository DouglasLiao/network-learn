import LessonPage from "@/components/lesson/LessonPage"
import NeighborsLab from "@/components/ping/NeighborsLab"
import { neighborTabs } from "@/content/ping/neighbor-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("ping-enlace")

export default async function PingLinkPage() {
  const tabs = await neighborTabs()

  return (
    <LessonPage id="ping-enlace" theme="ping-neighbor">
      {(missions) => <NeighborsLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
