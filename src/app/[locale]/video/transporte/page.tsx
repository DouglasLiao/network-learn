import LessonPage from "@/components/lesson/LessonPage"
import FetchLab from "@/components/video/FetchLab"
import { fetchTabs } from "@/content/video/fetch-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("video-transporte")

export default async function VideoTransportPage() {
  const tabs = await fetchTabs()
  return (
    <LessonPage id="video-transporte" theme="video-fetch">
      {(missions) => <FetchLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
