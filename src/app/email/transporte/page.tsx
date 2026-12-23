import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import TransportLab from "@/components/transport/TransportLab"
import { TRANSPORT_TABS } from "@/content/transport/tabs"

export const metadata: Metadata = {
  title: "Transporte no caminho do e-mail",
  description: "O SMTP confia no TCP. Abra uma conexão, perca segmentos e veja o que ele resolve sozinho.",
  // The same simulator as in the default journey.
  alternates: { canonical: "/licoes/transporte" },
}

export default function EmailTransportPage() {
  return <LessonPage id="email-transporte">{(missions) => <TransportLab missions={missions} tabs={TRANSPORT_TABS} />}</LessonPage>
}
