import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import SignalLab from "@/components/signal/SignalLab"
import { SIGNAL_TABS } from "@/content/signal/tabs"

export const metadata: Metadata = {
  title: "Física: simulador de sinais",
  description: "Estique o cabo, amostre um sinal, module uma onda e descubra os limites de Nyquist e Shannon.",
}

export default function PhysicalPage() {
  return (
    <LessonPage id="fisica" tagline="Estique o cabo e veja até onde o sinal resiste.">
      {(missions) => <SignalLab missions={missions} tabs={SIGNAL_TABS} />}
    </LessonPage>
  )
}
