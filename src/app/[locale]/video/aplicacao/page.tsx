import LessonPage from "@/components/lesson/LessonPage"
import PlayerLab from "@/components/video/PlayerLab"
import { playerTabs } from "@/content/video/player-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("video-aplicacao")

export default async function VideoApplicationPage() {
  const tabs = await playerTabs()
  return (
    <LessonPage id="video-aplicacao" theme="video-player">
      {(missions) => <PlayerLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
