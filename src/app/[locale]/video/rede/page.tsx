import LessonPage from "@/components/lesson/LessonPage"
import CopiesLab from "@/components/video/CopiesLab"
import { copiesTabs } from "@/content/video/copies-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("video-rede")

export default async function VideoNetworkPage() {
  const tabs = await copiesTabs()
  return (
    <LessonPage id="video-rede" theme="video-copies">
      {(missions) => <CopiesLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
