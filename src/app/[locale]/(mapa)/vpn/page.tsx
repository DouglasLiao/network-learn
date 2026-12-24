import JourneyPage from "@/components/journey/JourneyPage"
import { pageMetadata } from "@/i18n/page-metadata"

export const generateMetadata = () => pageMetadata("vpn-inicio")

export default function VpnJourney() {
  return <JourneyPage id="vpn" />
}
