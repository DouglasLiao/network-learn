import LessonPage from "@/components/lesson/LessonPage"
import FramesLab from "@/components/video/FramesLab"
import { FRAMES_TABS } from "@/content/video/frames-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("video-destino")

export default function VideoArrivalPage() {
  return <LessonPage id="video-destino">{(missions) => <FramesLab missions={missions} tabs={FRAMES_TABS} />}</LessonPage>
}
