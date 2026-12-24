import LessonPage from "@/components/lesson/LessonPage"
import LinkLab from "@/components/link/LinkLab"
import { LINK_TABS } from "@/content/link/tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("enlace")

export default function LinkPage() {
  return (
    <LessonPage id="enlace">
      {(missions) => <LinkLab missions={missions} tabs={LINK_TABS} />}
    </LessonPage>
  )
}
