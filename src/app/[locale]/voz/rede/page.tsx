import LessonPage from "@/components/lesson/LessonPage"
import QueueLab from "@/components/voice/QueueLab"
import { queueTabs } from "@/content/voice/queue-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("voz-rede")

export default async function VoiceNetworkPage() {
  const tabs = await queueTabs()
  return (
    <LessonPage id="voz-rede" theme="voice-queue">
      {(missions) => <QueueLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
