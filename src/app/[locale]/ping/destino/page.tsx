import LessonPage from "@/components/lesson/LessonPage"
import EchoLab from "@/components/ping/EchoLab"
import { echoTabs } from "@/content/ping/echo-tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("ping-destino")

export default async function PingArrivalPage() {
  const tabs = await echoTabs()

  return (
    <LessonPage id="ping-destino" theme="ping-echo">
      {(missions) => <EchoLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
