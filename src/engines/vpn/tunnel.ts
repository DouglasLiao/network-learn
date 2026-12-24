import {
  ADDRESSES,
  ESP_BYTES,
  LINK_LIMIT,
  type PacketTone,
  type TargetId,
  type TunnelPlace,
  type TunnelRoute,
} from "@/constants/vpn"

export type TunnelSettings = Readonly<{
  /** What goes through the VPN. */
  route: TunnelRoute
  target: TargetId
  /** Bytes of the original packet. */
  size: number
}>

export type Addresses = Readonly<{ from: string, to: string }>

/** What is on the way in one step. */
export type Envelope = Readonly<{
  /** Header added by the VPN. Null when there is none. */
  outer: Addresses | null
  inner: Addresses
  /** Bytes on the wire. */
  bytes: number
}>

/** What happens in a step. The lesson has a text for each. */
export type TunnelEvent =
  | "leaves"
  | "translated"
  | "noRoute"
  | "answered"
  | "tooBig"
  | "wrapped"
  | "wrapperTranslated"
  | "carried"
  | "unwrapped"
  | "forwarded"
  | "answeredCompany"

export type TunnelStep = Readonly<{ id: TunnelEvent, from: TunnelPlace, to: TunnelPlace, tone: PacketTone } & Envelope>

export type TunnelState = Readonly<{
  settings: TunnelSettings
  /** How the latest packet ended. Null before the first one, or once the settings changed. */
  result: "delivered" | "private" | "size" | null
  /** What each one learned from the latest packet. */
  seen: Readonly<{ cafe: string, /** Null when nothing got there. */ target: string | null }> | null
  reachedInternal: boolean
  /** Targets reached with only the company on the VPN. */
  split: readonly TargetId[]
  /** A packet did not fit, and whether one did after that. */
  tooBig: boolean
  fitted: boolean
}>

export type TunnelTurn = { state: TunnelState, steps: readonly TunnelStep[] }

export const START: TunnelState = {
  settings: { route: "off", target: "internal", size: 1400 },
  result: null,
  seen: null,
  reachedInternal: false,
  split: [],
  tooBig: false,
  fitted: false,
}

/** Bytes on the wire for a packet that goes inside another. */
export function sealedSize(size: number) {
  const { ip, udp, header, iv, trailer, check, align } = ESP_BYTES
  return ip + udp + header + iv + Math.ceil((size + trailer) / align) * align + check
}

/** Largest original packet that still fits in a link. */
export const LARGEST_INSIDE = (() => {
  let size = LINK_LIMIT
  while (sealedSize(size) > LINK_LIMIT) size--
  return size
})()

export const usesTunnel = ({ route, target }: TunnelSettings) =>
  route === "all" || (route === "company" && target === "internal")

export const withSettings = (state: TunnelState, change: Partial<TunnelSettings>): TunnelState => ({
  ...state,
  settings: { ...state.settings, ...change },
  result: null,
  seen: null,
})

/** Sends one packet and tells what happens to it at each hop. */
export function send(state: TunnelState): TunnelTurn {
  return usesTunnel(state.settings) ? sendInside(state) : sendPlain(state)
}

function sendPlain(state: TunnelState): TunnelTurn {
  const { target, size, route } = state.settings
  const to = ADDRESSES[target]
  const home = { outer: null, inner: { from: ADDRESSES.laptop, to }, bytes: size }
  const outside = { outer: null, inner: { from: ADDRESSES.cafe, to }, bytes: size }
  const leaving: readonly TunnelStep[] = [
    { id: "leaves", from: "you", to: "cafe", tone: "plain", ...home },
    { id: "translated", from: "cafe", to: "isp", tone: "plain", ...outside },
  ]

  if (target === "internal") {
    return {
      state: { ...state, result: "private", seen: { cafe: to, target: null } },
      steps: [
        ...leaving,
        { id: "noRoute", from: "isp", to: "isp", tone: "lost", ...outside },
      ],
    }
  }
  return {
    state: {
      ...state,
      result: "delivered",
      seen: { cafe: to, target: ADDRESSES.cafe },
      split: route === "company" ? withItem(state.split, target) : state.split,
    },
    steps: [
      ...leaving,
      { id: "answered", from: "isp", to: "site", tone: "plain", ...outside },
    ],
  }
}

function sendInside(state: TunnelState): TunnelTurn {
  const { target, size, route } = state.settings
  const inner = { from: ADDRESSES.tunnel, to: ADDRESSES[target] }
  const bytes = sealedSize(size)
  const wrapped = { outer: { from: ADDRESSES.laptop, to: ADDRESSES.gateway }, inner, bytes }

  if (bytes > LINK_LIMIT) {
    return {
      state: { ...state, result: "size", seen: null, tooBig: true },
      steps: [
        { id: "tooBig", from: "you", to: "you", tone: "lost", ...wrapped },
      ],
    }
  }

  const outside = { ...wrapped, outer: { from: ADDRESSES.cafe, to: ADDRESSES.gateway } }
  const trip: readonly TunnelStep[] = [
    { id: "wrapped", from: "you", to: "cafe", tone: "sealed", ...wrapped },
    { id: "wrapperTranslated", from: "cafe", to: "isp", tone: "sealed", ...outside },
    { id: "carried", from: "isp", to: "gateway", tone: "sealed", ...outside },
  ]
  const opened = { outer: null, inner, bytes: size }

  if (target === "internal") {
    return {
      state: {
        ...state,
        result: "delivered",
        seen: { cafe: ADDRESSES.gateway, target: ADDRESSES.tunnel },
        reachedInternal: true,
        split: route === "company" ? withItem(state.split, target) : state.split,
        fitted: state.fitted || state.tooBig,
      },
      steps: [
        ...trip,
        { id: "unwrapped", from: "gateway", to: "internal", tone: "plain", ...opened },
      ],
    }
  }
  const public_ = { ...opened, inner: { from: ADDRESSES.gateway, to: ADDRESSES.site } }
  return {
    state: {
      ...state,
      result: "delivered",
      seen: { cafe: ADDRESSES.gateway, target: ADDRESSES.gateway },
      fitted: state.fitted || state.tooBig,
    },
    steps: [
      ...trip,
      { id: "forwarded", from: "gateway", to: "isp", tone: "plain", ...public_ },
      { id: "answeredCompany", from: "isp", to: "site", tone: "plain", ...public_ },
    ],
  }
}

const withItem = <Item,>(list: readonly Item[], item: Item) => (list.includes(item) ? list : [...list, item])
