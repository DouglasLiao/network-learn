import LessonPage from "@/components/lesson/LessonPage"
import FilterLab from "@/components/ping/FilterLab"
import { filterTabs } from "@/content/ping/filter-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("ping-seguranca")

export default async function PingSecurityPage() {
  const tabs = await filterTabs()

  return (
    <LessonPage id="ping-seguranca" theme="ping-filter">
      {(missions) => <FilterLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
