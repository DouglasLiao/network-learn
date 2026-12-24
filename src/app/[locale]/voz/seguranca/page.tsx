import LessonPage from "@/components/lesson/LessonPage"
import VoiceSecurityLab from "@/components/voice/VoiceSecurityLab"
import { VOICE_SECURITY_TABS } from "@/content/voice/security-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("voz-seguranca")

export default function VoiceSecurityPage() {
  return <LessonPage id="voz-seguranca">{(missions) => <VoiceSecurityLab missions={missions} tabs={VOICE_SECURITY_TABS} />}</LessonPage>
}
