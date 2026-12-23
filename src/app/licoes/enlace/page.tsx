import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import LinkLab from "@/components/link/LinkLab"
import { LINK_TABS } from "@/content/link/tabs"

export const metadata: Metadata = {
  title: "Enlace: simulador de switch, CRC e colisões",
  description: "Veja o switch aprender endereços, teste o CRC e cause colisões num cabo compartilhado.",
}

export default function LinkPage() {
  return (
    <LessonPage id="enlace" tagline="Envie quadros, veja o switch aprender e cause colisões.">
      {(missions) => <LinkLab missions={missions} tabs={LINK_TABS} />}
    </LessonPage>
  )
}
