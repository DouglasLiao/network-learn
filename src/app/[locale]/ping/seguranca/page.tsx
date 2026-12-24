import LessonPage from "@/components/lesson/LessonPage"
import FilterLab from "@/components/ping/FilterLab"
import { FILTER_TABS } from "@/content/ping/filter-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("ping-seguranca")

export default function PingSecurityPage() {
  return <LessonPage id="ping-seguranca">{(missions) => <FilterLab missions={missions} tabs={FILTER_TABS} />}</LessonPage>
}
