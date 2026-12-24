import LessonPage from "@/components/lesson/LessonPage"
import SizesLab from "@/components/video/SizesLab"
import { SIZES_TABS } from "@/content/video/sizes-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("video-seguranca")

export default function VideoSecurityPage() {
  return <LessonPage id="video-seguranca">{(missions) => <SizesLab missions={missions} tabs={SIZES_TABS} />}</LessonPage>
}
