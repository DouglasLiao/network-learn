import LessonPage from "@/components/lesson/LessonPage"
import EchoLab from "@/components/ping/EchoLab"
import { ECHO_TABS } from "@/content/ping/echo-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("ping-destino")

export default function PingArrivalPage() {
  return <LessonPage id="ping-destino">{(missions) => <EchoLab missions={missions} tabs={ECHO_TABS} />}</LessonPage>
}
