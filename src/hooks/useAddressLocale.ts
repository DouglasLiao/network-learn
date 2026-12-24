import { useSyncExternalStore } from "react"

import { DEFAULT_LOCALE } from "@/constants/locales"
import { localeOf } from "@/lib/addresses"

const subscribe = () => () => {}

/** Language of the address on screen, for the page shown when no route matches, which is the same file for all of them. */
export const useAddressLocale = () =>
  useSyncExternalStore(
    subscribe,
    () => localeOf(location.pathname),
    () => DEFAULT_LOCALE,
  )
