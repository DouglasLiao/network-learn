import LessonPage from "@/components/lesson/LessonPage"
import PlayerLab from "@/components/video/PlayerLab"
import { PLAYER_TABS } from "@/content/video/player-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("video-aplicacao")

export default function VideoApplicationPage() {
  return <LessonPage id="video-aplicacao">{(missions) => <PlayerLab missions={missions} tabs={PLAYER_TABS} />}</LessonPage>
}
