import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import QueueLab from "@/components/voice/QueueLab"
import { QUEUE_TABS } from "@/content/voice/queue-tabs"

export const metadata: Metadata = {
  title: "Voz: simulador de filas e jitter",
  description: "Ponha uma ligação e um download na mesma saída de um roteador e compare fila única, prioridade e divisão do enlace.",
}

export default function VoiceNetworkPage() {
  return <LessonPage id="voz-rede">{(missions) => <QueueLab missions={missions} tabs={QUEUE_TABS} />}</LessonPage>
}
