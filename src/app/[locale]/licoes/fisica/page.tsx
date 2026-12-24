import LessonPage from "@/components/lesson/LessonPage"
import SignalLab from "@/components/signal/SignalLab"
import { SIGNAL_TABS } from "@/content/signal/tabs"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("fisica")

export default function PhysicalPage() {
  return (
    <LessonPage id="fisica">
      {(missions) => <SignalLab missions={missions} tabs={SIGNAL_TABS} />}
    </LessonPage>
  )
}
