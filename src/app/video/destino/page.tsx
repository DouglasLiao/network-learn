import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import FramesLab from "@/components/video/FramesLab"
import { FRAMES_TABS } from "@/content/video/frames-tabs"

export const metadata: Metadata = {
  title: "Vídeo: simulador de quadros I, P e B",
  description: "Abra um vídeo quadro por quadro, pule para o meio e veja um erro se espalhar.",
}

export default function VideoArrivalPage() {
  return <LessonPage id="video-destino">{(missions) => <FramesLab missions={missions} tabs={FRAMES_TABS} />}</LessonPage>
}
