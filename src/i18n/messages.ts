import type { Locale } from "@/constants/locales"
import type application from "@/messages/pt-BR/application.json"
import type arrival from "@/messages/pt-BR/arrival.json"
import type common from "@/messages/pt-BR/common.json"
import type emailIdentity from "@/messages/pt-BR/email-identity.json"
import type emailMail from "@/messages/pt-BR/email-mail.json"
import type emailMailbox from "@/messages/pt-BR/email-mailbox.json"
import type emailRelay from "@/messages/pt-BR/email-relay.json"
import type emailRoute from "@/messages/pt-BR/email-route.json"
import type emailShared from "@/messages/pt-BR/email-shared.json"
import type link from "@/messages/pt-BR/link.json"
import type maps from "@/messages/pt-BR/maps.json"
import type pages from "@/messages/pt-BR/pages.json"
import type pingEcho from "@/messages/pt-BR/ping-echo.json"
import type pingFilter from "@/messages/pt-BR/ping-filter.json"
import type pingNeighbor from "@/messages/pt-BR/ping-neighbor.json"
import type pingPath from "@/messages/pt-BR/ping-path.json"
import type pingShared from "@/messages/pt-BR/ping-shared.json"
import type pingTrip from "@/messages/pt-BR/ping-trip.json"
import type routing from "@/messages/pt-BR/routing.json"
import type security from "@/messages/pt-BR/security.json"
import type signal from "@/messages/pt-BR/signal.json"
import type stops from "@/messages/pt-BR/stops.json"
import type transport from "@/messages/pt-BR/transport.json"
import type videoCopies from "@/messages/pt-BR/video-copies.json"
import type videoFetch from "@/messages/pt-BR/video-fetch.json"
import type videoFrames from "@/messages/pt-BR/video-frames.json"
import type videoPlayer from "@/messages/pt-BR/video-player.json"
import type videoShared from "@/messages/pt-BR/video-shared.json"
import type videoSizes from "@/messages/pt-BR/video-sizes.json"
import type voiceCall from "@/messages/pt-BR/voice-call.json"
import type voicePlayout from "@/messages/pt-BR/voice-playout.json"
import type voiceQueue from "@/messages/pt-BR/voice-queue.json"
import type voiceSecurity from "@/messages/pt-BR/voice-security.json"
import type voiceShared from "@/messages/pt-BR/voice-shared.json"
import type voiceTalk from "@/messages/pt-BR/voice-talk.json"
import type vpnDoor from "@/messages/pt-BR/vpn-door.json"
import type vpnGateway from "@/messages/pt-BR/vpn-gateway.json"
import type vpnNames from "@/messages/pt-BR/vpn-names.json"
import type vpnShared from "@/messages/pt-BR/vpn-shared.json"
import type vpnStack from "@/messages/pt-BR/vpn-stack.json"
import type vpnTunnel from "@/messages/pt-BR/vpn-tunnel.json"
import type wifiCoverage from "@/messages/pt-BR/wifi-coverage.json"
import type wifiDhcp from "@/messages/pt-BR/wifi-dhcp.json"
import type wifiDiagnosis from "@/messages/pt-BR/wifi-diagnosis.json"
import type wifiJoin from "@/messages/pt-BR/wifi-join.json"
import type wifiPrivacy from "@/messages/pt-BR/wifi-privacy.json"
import type wifiShared from "@/messages/pt-BR/wifi-shared.json"

/** Each lesson has `tabs`, its text, which stays on the server, and `lab`, what its simulator shows. */
type LessonMessages = {
  application: typeof application
  transport: typeof transport
  routing: typeof routing
  link: typeof link
  signal: typeof signal
  security: typeof security
  arrival: typeof arrival
  "ping-echo": typeof pingEcho
  "ping-trip": typeof pingTrip
  "ping-path": typeof pingPath
  "ping-neighbor": typeof pingNeighbor
  "ping-filter": typeof pingFilter
  "ping-shared": typeof pingShared
  "wifi-coverage": typeof wifiCoverage
  "wifi-dhcp": typeof wifiDhcp
  "wifi-diagnosis": typeof wifiDiagnosis
  "wifi-join": typeof wifiJoin
  "wifi-privacy": typeof wifiPrivacy
  "wifi-shared": typeof wifiShared
  "email-mail": typeof emailMail
  "email-mailbox": typeof emailMailbox
  "email-route": typeof emailRoute
  "email-identity": typeof emailIdentity
  "email-relay": typeof emailRelay
  "email-shared": typeof emailShared
  "voice-call": typeof voiceCall
  "voice-talk": typeof voiceTalk
  "voice-queue": typeof voiceQueue
  "voice-security": typeof voiceSecurity
  "voice-playout": typeof voicePlayout
  "voice-shared": typeof voiceShared
  "video-player": typeof videoPlayer
  "video-frames": typeof videoFrames
  "video-copies": typeof videoCopies
  "video-sizes": typeof videoSizes
  "video-fetch": typeof videoFetch
  "video-shared": typeof videoShared
  "vpn-names": typeof vpnNames
  "vpn-door": typeof vpnDoor
  "vpn-tunnel": typeof vpnTunnel
  "vpn-gateway": typeof vpnGateway
  "vpn-stack": typeof vpnStack
  "vpn-shared": typeof vpnShared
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
  "ping-echo": (locale: Locale) => import(`@/messages/${locale}/ping-echo.json`),
  "ping-trip": (locale: Locale) => import(`@/messages/${locale}/ping-trip.json`),
  "ping-path": (locale: Locale) => import(`@/messages/${locale}/ping-path.json`),
  "ping-neighbor": (locale: Locale) => import(`@/messages/${locale}/ping-neighbor.json`),
  "ping-filter": (locale: Locale) => import(`@/messages/${locale}/ping-filter.json`),
  "ping-shared": (locale: Locale) => import(`@/messages/${locale}/ping-shared.json`),
  "wifi-coverage": (locale: Locale) => import(`@/messages/${locale}/wifi-coverage.json`),
  "wifi-dhcp": (locale: Locale) => import(`@/messages/${locale}/wifi-dhcp.json`),
  "wifi-diagnosis": (locale: Locale) => import(`@/messages/${locale}/wifi-diagnosis.json`),
  "wifi-join": (locale: Locale) => import(`@/messages/${locale}/wifi-join.json`),
  "wifi-privacy": (locale: Locale) => import(`@/messages/${locale}/wifi-privacy.json`),
  "wifi-shared": (locale: Locale) => import(`@/messages/${locale}/wifi-shared.json`),
  "email-mail": (locale: Locale) => import(`@/messages/${locale}/email-mail.json`),
  "email-mailbox": (locale: Locale) => import(`@/messages/${locale}/email-mailbox.json`),
  "email-route": (locale: Locale) => import(`@/messages/${locale}/email-route.json`),
  "email-identity": (locale: Locale) => import(`@/messages/${locale}/email-identity.json`),
  "email-relay": (locale: Locale) => import(`@/messages/${locale}/email-relay.json`),
  "email-shared": (locale: Locale) => import(`@/messages/${locale}/email-shared.json`),
  "voice-call": (locale: Locale) => import(`@/messages/${locale}/voice-call.json`),
  "voice-talk": (locale: Locale) => import(`@/messages/${locale}/voice-talk.json`),
  "voice-queue": (locale: Locale) => import(`@/messages/${locale}/voice-queue.json`),
  "voice-security": (locale: Locale) => import(`@/messages/${locale}/voice-security.json`),
  "voice-playout": (locale: Locale) => import(`@/messages/${locale}/voice-playout.json`),
  "voice-shared": (locale: Locale) => import(`@/messages/${locale}/voice-shared.json`),
  "video-player": (locale: Locale) => import(`@/messages/${locale}/video-player.json`),
  "video-frames": (locale: Locale) => import(`@/messages/${locale}/video-frames.json`),
  "video-copies": (locale: Locale) => import(`@/messages/${locale}/video-copies.json`),
  "video-sizes": (locale: Locale) => import(`@/messages/${locale}/video-sizes.json`),
  "video-fetch": (locale: Locale) => import(`@/messages/${locale}/video-fetch.json`),
  "video-shared": (locale: Locale) => import(`@/messages/${locale}/video-shared.json`),
  "vpn-names": (locale: Locale) => import(`@/messages/${locale}/vpn-names.json`),
  "vpn-door": (locale: Locale) => import(`@/messages/${locale}/vpn-door.json`),
  "vpn-tunnel": (locale: Locale) => import(`@/messages/${locale}/vpn-tunnel.json`),
  "vpn-gateway": (locale: Locale) => import(`@/messages/${locale}/vpn-gateway.json`),
  "vpn-stack": (locale: Locale) => import(`@/messages/${locale}/vpn-stack.json`),
  "vpn-shared": (locale: Locale) => import(`@/messages/${locale}/vpn-shared.json`),
} satisfies Record<keyof SiteMessages, (locale: Locale) => Promise<{ default: unknown }>>

export async function loadMessages(locale: Locale): Promise<SiteMessages> {
  const files = await Promise.all(
    Object.entries(FILES).map(async ([name, load]) => [name, (await load(locale)).default] as const),
  )
  return Object.fromEntries(files) as unknown as SiteMessages
}
