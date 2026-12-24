import LessonPage from "@/components/lesson/LessonPage"
import TalkLab from "@/components/voice/TalkLab"
import { TALK_TABS } from "@/content/voice/talk-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("voz-destino")

export default function VoiceArrivalPage() {
  return <LessonPage id="voz-destino">{(missions) => <TalkLab missions={missions} tabs={TALK_TABS} />}</LessonPage>
}
