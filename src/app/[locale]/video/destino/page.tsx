import LessonPage from "@/components/lesson/LessonPage"
import FramesLab from "@/components/video/FramesLab"
import { framesTabs } from "@/content/video/frames-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("video-destino")

export default async function VideoArrivalPage() {
  const tabs = await framesTabs()
  return (
    <LessonPage id="video-destino" theme="video-frames">
      {(missions) => <FramesLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
