import LessonPage from "@/components/lesson/LessonPage"
import CallLab from "@/components/voice/CallLab"
import { callTabs } from "@/content/voice/call-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("voz-aplicacao")

export default async function VoiceApplicationPage() {
  const tabs = await callTabs()
  return (
    <LessonPage id="voz-aplicacao" theme="voice-call">
      {(missions) => <CallLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
