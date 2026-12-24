import LessonPage from "@/components/lesson/LessonPage"
import DoorLab from "@/components/vpn/DoorLab"
import { DOOR_TABS } from "@/content/vpn/door-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("vpn-destino")

export default function VpnArrivalPage() {
  return <LessonPage id="vpn-destino">{(missions) => <DoorLab missions={missions} tabs={DOOR_TABS} />}</LessonPage>
}
