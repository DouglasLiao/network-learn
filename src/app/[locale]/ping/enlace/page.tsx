import LessonPage from "@/components/lesson/LessonPage"
import NeighborsLab from "@/components/ping/NeighborsLab"
import { NEIGHBOR_TABS } from "@/content/ping/neighbor-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("ping-enlace")

export default function PingLinkPage() {
  return <LessonPage id="ping-enlace">{(missions) => <NeighborsLab missions={missions} tabs={NEIGHBOR_TABS} />}</LessonPage>
}
