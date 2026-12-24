import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import NeighborsLab from "@/components/ping/NeighborsLab"
import { NEIGHBOR_TABS } from "@/content/ping/neighbor-tabs"

export const metadata: Metadata = {
  title: "ARP: o que acontece antes do ping",
  description: "Pingue um vizinho, um site de fora e um IP sem dono, e veja o ARP descobrir para qual MAC vai cada quadro.",
}

export default function PingLinkPage() {
  return <LessonPage id="ping-enlace">{(missions) => <NeighborsLab missions={missions} tabs={NEIGHBOR_TABS} />}</LessonPage>
}
