import type { Metadata } from "next"

import LessonPage from "@/components/lesson/LessonPage"
import NamesLab from "@/components/vpn/NamesLab"
import { NAMES_TABS } from "@/content/vpn/names-tabs"

export const metadata: Metadata = {
  title: "VPN: quem traduz os nomes",
  description: "Abra sites internos e públicos com o DNS do café, o da empresa ou os dois, e veja quem fica sabendo de cada nome.",
}

export default function VpnApplicationPage() {
  return <LessonPage id="vpn-aplicacao">{(missions) => <NamesLab missions={missions} tabs={NAMES_TABS} />}</LessonPage>
}
