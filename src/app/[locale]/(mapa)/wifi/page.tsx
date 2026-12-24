import JourneyPage from "@/components/journey/JourneyPage"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("wifi-inicio")

export default function WifiJourney() {
  return <JourneyPage id="wifi" />
}
