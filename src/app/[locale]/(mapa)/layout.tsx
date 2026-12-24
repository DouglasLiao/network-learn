import type { ReactNode } from "react"
import { NextIntlClientProvider } from "next-intl"
import { getMessages } from "next-intl/server"

import JourneyBackdrop from "@/components/journey/JourneyBackdrop"
import type { SiteMessages } from "@/i18n/messages"

/** Shared by every journey, so that the 3D scene survives the change of page and can travel from map to map. */
export default async function JourneysLayout({ children }: { children: ReactNode }) {
  const { common, maps } = await getMessages()
  return (
    <NextIntlClientProvider messages={{ common, maps } as SiteMessages}>
      <JourneyBackdrop>{children}</JourneyBackdrop>
    </NextIntlClientProvider>
  )
}
