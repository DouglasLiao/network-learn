import { Vector3 } from "three"

import { MAP_SPACING } from "@/constants/scene"
import { journeyOf, JOURNEYS, type JourneyId } from "@/content/journeys"
import type { StopId } from "@/content/lessons"
import type { Vec3 } from "@/scenes/shared/types"

import { EMAIL_MAP, EMAIL_SHOTS } from "./maps/email"
import { PAGE_MAP, PAGE_SHOTS } from "./maps/page"
import { PING_MAP, PING_SHOTS } from "./maps/ping"
import type { JourneyMap, Shot } from "./maps/types"
import { VIDEO_MAP, VIDEO_SHOTS } from "./maps/video"
import { VOICE_MAP, VOICE_SHOTS } from "./maps/voice"
import { VPN_MAP, VPN_SHOTS } from "./maps/vpn"
import { WIFI_MAP, WIFI_SHOTS } from "./maps/wifi"

export const MAPS: Record<JourneyId, JourneyMap> = {
  pagina: PAGE_MAP,
  ping: PING_MAP,
  wifi: WIFI_MAP,
  email: EMAIL_MAP,
  voz: VOICE_MAP,
  video: VIDEO_MAP,
  vpn: VPN_MAP,
}

const SHOTS: Record<StopId, Shot> = {
  ...PAGE_SHOTS,
  ...PING_SHOTS,
  ...WIFI_SHOTS,
  ...EMAIL_SHOTS,
  ...VOICE_SHOTS,
  ...VIDEO_SHOTS,
  ...VPN_SHOTS,
}

export const shotAt = (stop: StopId) => SHOTS[stop]

/** The opening shot of a journey, which shows its whole map. */
export const overviewOf = (stop: StopId) => SHOTS[journeyOf(stop).stops[0].id]

/** Maps stand side by side in the order of the menu, each one to the right of the previous on the screen. */
export const placeOf = (journey: JourneyId) => JOURNEYS.findIndex(({ id }) => id === journey) * MAP_SPACING

const RIGHT = new Vector3(1, 0, -1).normalize()

/** World position at a distance to the right of the first map. */
export const alongTheMaps = (distance: number): Vec3 => [RIGHT.x * distance, 0, RIGHT.z * distance]
