import JourneyPage from "@/components/journey/JourneyPage"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("video-inicio")

export default function VideoJourney() {
  return <JourneyPage id="video" />
}
