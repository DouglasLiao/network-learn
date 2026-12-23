import type { StopId } from "@/content/lessons"
import { atHeight, between, onScreen } from "@/scenes/shared/isometric"
import type { Vec3 } from "@/scenes/shared/types"

import type { JourneyMap, MapNode, Shot } from "./types"

const NODES = {
  ana: { label: "Você", kind: "laptop", position: onScreen(-17.6, 2.6), labelHeight: -1.6 },
  outbox: { label: "Seu servidor de e-mail", kind: "mail-server", position: onScreen(-10, -1.4), labelHeight: -1.9 },
  dns: { label: "DNS", kind: "server", position: onScreen(-3.4, -5.4), labelHeight: 3.6, scale: 0.65 },
  hopA: { label: "Provedor A", kind: "core-router", position: onScreen(-3.6, 2.4), labelHeight: 2.2 },
  hopB: { label: "Provedor B", kind: "core-router", position: onScreen(3, -1.4), labelHeight: 2.2 },
  inbox: { label: "Servidor da Bia", kind: "mail-server", position: onScreen(10.4, 2), labelHeight: -1.9 },
  bia: { label: "Bia", kind: "phone", position: onScreen(17.6, -1.4), labelHeight: -1.4, scale: 1.2 },
} as const satisfies Record<string, MapNode>

type NodeId = keyof typeof NODES

const yard = (id: NodeId, radius: number) => ({ id, center: NODES[id].position, radius, sides: 6 })

/** Post offices in the middle of the way: a letter rests at each one before moving on. */
export const EMAIL_MAP: JourneyMap = {
  theme: { ground: "map-email-ground", plate: "map-email-plate", cable: "map-email-cable", device: "map-email-device" },
  core: "envelope",
  nodes: NODES,
  links: [
    ["ana", "outbox"],
    ["outbox", "dns"],
    ["outbox", "hopA"],
    ["hopA", "hopB"],
    ["hopB", "inbox"],
    ["inbox", "bia"],
  ],
  plates: [
    yard("ana", 2.9),
    yard("outbox", 3.6),
    yard("dns", 1.9),
    yard("hopA", 2.3),
    yard("hopB", 2.3),
    yard("inbox", 3.6),
    yard("bia", 2.4),
  ],
}

const above = (id: NodeId, height: number) => atHeight(NODES[id].position, height)

const AT_ANA = above("ana", 3.3)
const AT_OUTBOX = above("outbox", 4.4)
const AT_INBOX = above("inbox", 4.4)
const BETWEEN_PROVIDERS = [above("hopA", 2.4), above("hopB", 2.4)]
/** Where letters land in front of a post office. */
const doorstep = (id: NodeId, right: number, down: number): Vec3 => {
  const [x, , z] = NODES[id].position
  const [dx, , dz] = onScreen(right, down)
  return [x + dx, 0.3, z + dz]
}

export const EMAIL_SHOTS = {
  "email-inicio": {
    target: onScreen(0, -0.6, 1),
    view: { width: 42, height: 19 },
    path: [AT_ANA, AT_OUTBOX, ...BETWEEN_PROVIDERS, AT_INBOX, above("bia", 3.8)],
    hop: 1,
    packetSize: 1.6,
    focus: ["ana", "bia"],
  },
  "email-aplicacao": {
    target: onScreen(-12, 0.2, 1.6),
    view: { width: 18, height: 12 },
    path: [AT_ANA, AT_OUTBOX],
    hop: 1,
    focus: ["ana", "outbox", "dns"],
    effects: [{ kind: "queue", from: doorstep("outbox", 6.2, 2.6), to: doorstep("outbox", 1.4, 0.6) }],
  },
  "email-transporte": {
    target: onScreen(0.2, -1.6, 2.6),
    view: { width: 32, height: 18 },
    path: [AT_OUTBOX],
    focus: ["outbox", "inbox"],
    effects: [{ kind: "stream", from: AT_OUTBOX, middle: onScreen(0.2, 0, 14), to: AT_INBOX }],
  },
  "email-rede": {
    target: onScreen(0, 0.2, 1.2),
    view: { width: 28, height: 15 },
    path: [AT_OUTBOX, ...BETWEEN_PROVIDERS, AT_INBOX],
    hop: 1.4,
    packetSize: 1.3,
    focus: ["outbox", "hopA", "hopB", "inbox"],
  },
  "email-seguranca": {
    target: above("inbox", 1.8),
    view: { width: 14, height: 11 },
    path: [BETWEEN_PROVIDERS[1], AT_INBOX],
    hop: 1,
    focus: ["inbox"],
    effects: [
      {
        kind: "blocked",
        from: between(NODES.hopB.position, NODES.inbox.position, 0.2),
        to: between(NODES.hopB.position, NODES.inbox.position, 0.74),
      },
    ],
  },
  "email-destino": {
    target: onScreen(13.8, 0.6, 1.4),
    view: { width: 16, height: 11 },
    path: [AT_INBOX, above("bia", 3.8)],
    hop: 1,
    focus: ["inbox", "bia"],
    effects: [{ kind: "pile", center: doorstep("inbox", 1.6, 1.7) }],
  },
} satisfies Partial<Record<StopId, Shot>>
