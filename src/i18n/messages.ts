import type { Locale } from "@/constants/locales"
import type application from "@/messages/pt-BR/application.json"
import type arrival from "@/messages/pt-BR/arrival.json"
import type common from "@/messages/pt-BR/common.json"
import type link from "@/messages/pt-BR/link.json"
import type maps from "@/messages/pt-BR/maps.json"
import type pages from "@/messages/pt-BR/pages.json"
import type routing from "@/messages/pt-BR/routing.json"
import type security from "@/messages/pt-BR/security.json"
import type signal from "@/messages/pt-BR/signal.json"
import type stops from "@/messages/pt-BR/stops.json"
import type transport from "@/messages/pt-BR/transport.json"

/** Each lesson has `tabs`, its text, which stays on the server, and `lab`, what its simulator shows. */
type LessonMessages = {
  application: typeof application
  transport: typeof transport
  routing: typeof routing
  link: typeof link
  signal: typeof signal
  security: typeof security
  arrival: typeof arrival
}

export type LessonTheme = keyof LessonMessages

/** One namespace per file of `src/messages/<locale>`. Portuguese is the reference for the types. */
export type SiteMessages = LessonMessages & {
  common: typeof common
  pages: typeof pages
  stops: typeof stops
  maps: typeof maps
}

/** One import per file: the bundler only follows a path with a single variable part. */
const FILES = {
  common: (locale: Locale) => import(`@/messages/${locale}/common.json`),
  pages: (locale: Locale) => import(`@/messages/${locale}/pages.json`),
  stops: (locale: Locale) => import(`@/messages/${locale}/stops.json`),
  maps: (locale: Locale) => import(`@/messages/${locale}/maps.json`),
  application: (locale: Locale) => import(`@/messages/${locale}/application.json`),
  transport: (locale: Locale) => import(`@/messages/${locale}/transport.json`),
  routing: (locale: Locale) => import(`@/messages/${locale}/routing.json`),
  link: (locale: Locale) => import(`@/messages/${locale}/link.json`),
  signal: (locale: Locale) => import(`@/messages/${locale}/signal.json`),
  security: (locale: Locale) => import(`@/messages/${locale}/security.json`),
  arrival: (locale: Locale) => import(`@/messages/${locale}/arrival.json`),
} satisfies Record<keyof SiteMessages, (locale: Locale) => Promise<{ default: unknown }>>

export async function loadMessages(locale: Locale): Promise<SiteMessages> {
  const files = await Promise.all(
    Object.entries(FILES).map(async ([name, load]) => [name, (await load(locale)).default] as const),
  )
  return Object.fromEntries(files) as unknown as SiteMessages
}
