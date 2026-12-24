import LessonPage from "@/components/lesson/LessonPage"
import StackLab from "@/components/vpn/StackLab"
import { STACK_TABS } from "@/content/vpn/stack-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("vpn-transporte")

export default function VpnTransportPage() {
  return <LessonPage id="vpn-transporte">{(missions) => <StackLab missions={missions} tabs={STACK_TABS} />}</LessonPage>
}
