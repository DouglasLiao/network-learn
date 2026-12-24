import LessonPage from "@/components/lesson/LessonPage"
import VoiceSecurityLab from "@/components/voice/VoiceSecurityLab"
import { voiceSecurityTabs } from "@/content/voice/security-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("voz-seguranca")

export default async function VoiceSecurityPage() {
  const tabs = await voiceSecurityTabs()
  return (
    <LessonPage id="voz-seguranca" theme="voice-security">
      {(missions) => <VoiceSecurityLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
