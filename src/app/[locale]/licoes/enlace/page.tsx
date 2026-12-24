import LessonPage from "@/components/lesson/LessonPage"
import LinkLab from "@/components/link/LinkLab"
import { linkTabs } from "@/content/link/tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("enlace")

export default async function LinkPage() {
  const tabs = await linkTabs()
  return (
    <LessonPage id="enlace" theme="link">
      {(missions) => <LinkLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
