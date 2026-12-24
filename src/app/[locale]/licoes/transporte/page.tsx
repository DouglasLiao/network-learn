import LessonPage from "@/components/lesson/LessonPage"
import TransportLab from "@/components/transport/TransportLab"
import { TRANSPORT_TABS } from "@/content/transport/tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("transporte")

export default function TransportPage() {
  return (
    <LessonPage id="transporte">
      {(missions) => <TransportLab missions={missions} tabs={TRANSPORT_TABS} />}
    </LessonPage>
  )
}
