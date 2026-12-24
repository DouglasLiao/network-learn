import JourneyPage from "@/components/journey/JourneyPage"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("ping-inicio")

export default function PingJourney() {
  return <JourneyPage id="ping" />
}
