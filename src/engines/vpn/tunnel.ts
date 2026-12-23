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

export type TunnelStep = Readonly<
  { from: TunnelPlace, to: TunnelPlace, tone: PacketTone, text: string, detail: string } & Envelope
>

export type TunnelState = Readonly<{
  settings: TunnelSettings
  /** How the latest packet ended. Null before the first one, or once the settings changed. */
  result: "delivered" | "private" | "size" | null
  /** What each one learned from the latest packet. */
  seen: Readonly<{ cafe: string, target: string }> | null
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
    {
      from: "you",
      to: "cafe",
      tone: "plain",
      text: `Para ${to}`,
      detail: "O pacote sai como sempre. Quem estiver na rede do café lê o destino.",
      ...home,
    },
    {
      from: "cafe",
      to: "isp",
      tone: "plain",
      text: `De ${ADDRESSES.cafe}`,
      detail: "O roteador do café troca a origem pelo endereço público dele.",
      ...outside,
    },
  ]

  if (target === "internal") {
    return {
      state: { ...state, result: "private", seen: { cafe: to, target: "nada" } },
      steps: [
        ...leaving,
        {
          from: "isp",
          to: "isp",
          tone: "lost",
          text: "Sem rota",
          detail: `${to} é um endereço privado. Existe em muitas redes, e a internet não leva a nenhuma delas.`,
          ...outside,
        },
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
      {
        from: "isp",
        to: "site",
        tone: "plain",
        text: "Entregue",
        detail: "O site responde para o endereço do café.",
        ...outside,
      },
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
        {
          from: "you",
          to: "you",
          tone: "lost",
          text: `${bytes} bytes não cabem em ${LINK_LIMIT}`,
          detail: `O embrulho ocupou o espaço que faltava. Por aqui passam pacotes de até ${LARGEST_INSIDE} bytes.`,
          ...wrapped,
        },
      ],
    }
  }

  const outside = { ...wrapped, outer: { from: ADDRESSES.cafe, to: ADDRESSES.gateway } }
  const trip: readonly TunnelStep[] = [
    {
      from: "you",
      to: "cafe",
      tone: "sealed",
      text: `Para ${ADDRESSES.gateway}`,
      detail: "O pacote inteiro foi cifrado e virou a carga de outro. O café só vê o endereço do gateway.",
      ...wrapped,
    },
    {
      from: "cafe",
      to: "isp",
      tone: "sealed",
      text: `De ${ADDRESSES.cafe}`,
      detail: "O café troca a origem do pacote de fora. O de dentro segue intacto.",
      ...outside,
    },
    {
      from: "isp",
      to: "gateway",
      tone: "sealed",
      text: "Mais um pacote comum",
      detail: "Para os roteadores, é um pacote como outro qualquer. Nenhum deles sabe que há outro dentro.",
      ...outside,
    },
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
        {
          from: "gateway",
          to: "internal",
          tone: "plain",
          text: `Para ${ADDRESSES.internal}`,
          detail: "O gateway abre o pacote de fora e entrega o de dentro, como se você estivesse no escritório.",
          ...opened,
        },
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
      {
        from: "gateway",
        to: "isp",
        tone: "plain",
        text: `De ${ADDRESSES.gateway}`,
        detail: "O gateway abre o pacote, troca a origem pela dele e o devolve à internet, sem o embrulho.",
        ...public_,
      },
      {
        from: "isp",
        to: "site",
        tone: "plain",
        text: "Entregue",
        detail: "O site acha que você está na empresa. O pacote deu uma volta maior por isso.",
        ...public_,
      },
    ],
  }
}

const withItem = <Item,>(list: readonly Item[], item: Item) => (list.includes(item) ? list : [...list, item])
