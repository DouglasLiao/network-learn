import LessonPage from "@/components/lesson/LessonPage"
import PlayoutLab from "@/components/voice/PlayoutLab"
import { VOICE_TABS } from "@/content/voice/voice-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("voz-transporte")

export default function VoiceTransportPage() {
  return <LessonPage id="voz-transporte">{(missions) => <PlayoutLab missions={missions} tabs={VOICE_TABS} />}</LessonPage>
}
