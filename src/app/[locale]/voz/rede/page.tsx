import LessonPage from "@/components/lesson/LessonPage"
import QueueLab from "@/components/voice/QueueLab"
import { QUEUE_TABS } from "@/content/voice/queue-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("voz-rede")

export default function VoiceNetworkPage() {
  return <LessonPage id="voz-rede">{(missions) => <QueueLab missions={missions} tabs={QUEUE_TABS} />}</LessonPage>
}
