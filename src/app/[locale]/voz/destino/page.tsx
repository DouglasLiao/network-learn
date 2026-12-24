import LessonPage from "@/components/lesson/LessonPage"
import TalkLab from "@/components/voice/TalkLab"
import { talkTabs } from "@/content/voice/talk-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("voz-destino")

export default async function VoiceArrivalPage() {
  const tabs = await talkTabs()
  return (
    <LessonPage id="voz-destino" theme="voice-talk">
      {(missions) => <TalkLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
