import LessonPage from "@/components/lesson/LessonPage"
import TransportLab from "@/components/transport/TransportLab"
import { transportTabs } from "@/content/transport/tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("transporte")

export default async function TransportPage() {
  const tabs = await transportTabs()
  return (
    <LessonPage id="transporte" theme="transport">
      {(missions) => <TransportLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
