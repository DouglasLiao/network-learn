import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import StackLab from "@/components/vpn/StackLab"
import { STACK_TABS } from "@/content/vpn/stack-tabs"

export const metadata: Metadata = {
  title: "VPN: um TCP dentro de outro",
  description: "Baixe os mesmos arquivos por um túnel sobre UDP e por outro sobre TCP, e veja o que as perdas fazem com cada um.",
}

export default function VpnTransportPage() {
  return <LessonPage id="vpn-transporte">{(missions) => <StackLab missions={missions} tabs={STACK_TABS} />}</LessonPage>
}
