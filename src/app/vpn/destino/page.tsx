import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import DoorLab from "@/components/vpn/DoorLab"
import { DOOR_TABS } from "@/content/vpn/door-tabs"

export const metadata: Metadata = {
  title: "VPN: na porta da empresa",
  description: "Seja o gateway: abra cada embrulho, decida o que pode entrar e veja o que ainda se lê depois que o túnel acaba.",
}

export default function VpnArrivalPage() {
  return <LessonPage id="vpn-destino">{(missions) => <DoorLab missions={missions} tabs={DOOR_TABS} />}</LessonPage>
}
