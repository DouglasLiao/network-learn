import LessonPage from "@/components/lesson/LessonPage"
import SignalLab from "@/components/signal/SignalLab"
import { signalTabs } from "@/content/signal/tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("fisica")

export default async function PhysicalPage() {
  const tabs = await signalTabs()
  return (
    <LessonPage id="fisica" theme="signal">
      {(missions) => <SignalLab missions={missions} tabs={tabs} />}
    </LessonPage>
  )
}
