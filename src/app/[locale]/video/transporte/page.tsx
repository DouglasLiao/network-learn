import LessonPage from "@/components/lesson/LessonPage"
import FetchLab from "@/components/video/FetchLab"
import { FETCH_TABS } from "@/content/video/fetch-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("video-transporte")

export default function VideoTransportPage() {
  return <LessonPage id="video-transporte">{(missions) => <FetchLab missions={missions} tabs={FETCH_TABS} />}</LessonPage>
}
