import LessonPage from "@/components/lesson/LessonPage"
import CallLab from "@/components/voice/CallLab"
import { CALL_TABS } from "@/content/voice/call-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("voz-aplicacao")

export default function VoiceApplicationPage() {
  return <LessonPage id="voz-aplicacao">{(missions) => <CallLab missions={missions} tabs={CALL_TABS} />}</LessonPage>
}
