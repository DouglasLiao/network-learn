import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import LinkLab from "@/components/link/LinkLab"
import { LINK_TABS } from "@/content/link/tabs"

export const metadata: Metadata = {
  title: "Enlace no caminho do ping",
  description: "O quadro que leva um ping é igual a qualquer outro. Veja o switch, o CRC e as colisões.",
  // The same simulator as in the default journey.
  alternates: { canonical: "/licoes/enlace" },
}

export default function PingLinkPage() {
  return <LessonPage id="ping-enlace">{(missions) => <LinkLab missions={missions} tabs={LINK_TABS} />}</LessonPage>
}
