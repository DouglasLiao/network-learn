import LessonPage from "@/components/lesson/LessonPage"
import NamesLab from "@/components/vpn/NamesLab"
import { NAMES_TABS } from "@/content/vpn/names-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("vpn-aplicacao")

export default function VpnApplicationPage() {
  return <LessonPage id="vpn-aplicacao">{(missions) => <NamesLab missions={missions} tabs={NAMES_TABS} />}</LessonPage>
}
