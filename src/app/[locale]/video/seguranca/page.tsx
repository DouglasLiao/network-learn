import LessonPage from "@/components/lesson/LessonPage"
import SizesLab from "@/components/video/SizesLab"
import { sizesTabs } from "@/content/video/sizes-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("video-seguranca")

export default async function VideoSecurityPage() {
  const tabs = await sizesTabs()
  return (
    <LessonPage id="video-seguranca" theme="video-sizes">
      {(missions) => <SizesLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
