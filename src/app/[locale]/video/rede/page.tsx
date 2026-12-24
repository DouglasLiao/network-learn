import LessonPage from "@/components/lesson/LessonPage"
import CopiesLab from "@/components/video/CopiesLab"
import { COPIES_TABS } from "@/content/video/copies-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("video-rede")

export default function VideoNetworkPage() {
  return <LessonPage id="video-rede">{(missions) => <CopiesLab missions={missions} tabs={COPIES_TABS} />}</LessonPage>
}
