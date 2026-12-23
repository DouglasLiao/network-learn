import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import SignalLab from "@/components/signal/SignalLab"
import { SIGNAL_TABS } from "@/content/signal/tabs"

export const metadata: Metadata = {
  title: "Física no caminho do Wi-Fi",
  description: "O Wi-Fi leva bits por ondas de rádio. Module uma onda e veja o ruído atrapalhar.",
  // The same simulator as in the default journey.
  alternates: { canonical: "/licoes/fisica" },
}

export default function WifiPhysicalPage() {
  return <LessonPage id="wifi-fisica">{(missions) => <SignalLab missions={missions} tabs={SIGNAL_TABS} />}</LessonPage>
}
