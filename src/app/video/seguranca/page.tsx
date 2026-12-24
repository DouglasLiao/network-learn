import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import SizesLab from "@/components/video/SizesLab"
import { SIZES_TABS } from "@/content/video/sizes-tabs"

export const metadata: Metadata = {
  title: "Vídeo: o que os tamanhos revelam",
  description: "Reconheça um filme cifrado só pelo tamanho das partes, e veja quanto custa escondê-lo.",
}

export default function VideoSecurityPage() {
  return <LessonPage id="video-seguranca">{(missions) => <SizesLab missions={missions} tabs={SIZES_TABS} />}</LessonPage>
}
