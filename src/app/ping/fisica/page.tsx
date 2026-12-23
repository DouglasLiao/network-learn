import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import SignalLab from "@/components/signal/SignalLab"
import { SIGNAL_TABS } from "@/content/signal/tabs"

export const metadata: Metadata = {
  title: "Física no caminho do ping",
  description: "No cabo, um ping é um sinal como outro qualquer. Estique o cabo e procure o limite.",
  // The same simulator as in the default journey.
  alternates: { canonical: "/licoes/fisica" },
}

export default function PingPhysicalPage() {
  return <LessonPage id="ping-fisica">{(missions) => <SignalLab missions={missions} tabs={SIGNAL_TABS} />}</LessonPage>
}
