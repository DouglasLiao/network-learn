import LessonPage from "@/components/lesson/LessonPage"
import PlayoutLab from "@/components/voice/PlayoutLab"
import { voiceTabs } from "@/content/voice/voice-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("voz-transporte")

export default async function VoiceTransportPage() {
  const tabs = await voiceTabs()
  return (
    <LessonPage id="voz-transporte" theme="voice-playout">
      {(missions) => <PlayoutLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
