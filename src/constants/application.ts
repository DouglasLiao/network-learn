import type { ColorToken } from "@/constants/colors"
import type { Memory, NodeId, Path, Phase } from "@/engines/application/visit"

export const SITES = ["www.example.com", "blog.example.com", "www.example.org"]
export const PATHS: readonly Path[] = ["/", "/foto.jpg", "/antiga", "/sumiu"]

/** The three parts of a visit. */
export const PHASES: readonly { id: Phase, label: string, color: ColorToken }[] = [
  { id: "dns", label: "DNS", color: "chart-amber" },
  { id: "tcp", label: "TCP", color: "chart-orange" },
  { id: "http", label: "HTTP", color: "chart-teal" },
]

/** Latest visits kept in the table of times. */
export const VISITS_SHOWN = 3

export const EMPTY_MEMORY: Memory = { addresses: {}, zones: {}, copies: {} }

/** All the names live in the same machine, which tells them apart by the Host header. */
export const WEB_IP = "192.0.2.10"

/** Seconds that the resolver may keep each kind of answer. */
export const ADDRESS_TTL = 300
export const ZONE_TTL = 172_800

/** Milliseconds of a one-way trip to each server. */
export const DELAYS: Record<Exclude<NodeId, "client">, number> = {
  resolver: 5,
  root: 20,
  tld: 15,
  authoritative: 40,
  web: 50,
}

/** What the server has to offer. `transfer` is the extra time that a large body takes, in milliseconds. */
export const RESOURCES: Record<
  "/" | "/foto.jpg",
  { type: string, length: number, etag: string, body: string, transfer: number }
> = {
  "/": { type: "text/html", length: 1256, etag: '"p1"', body: "<html>…</html>", transfer: 0 },
  "/foto.jpg": { type: "image/jpeg", length: 84_000, etag: '"f1"', body: "(bytes da imagem)", transfer: 120 },
}

/** Seconds that a message stays on screen: longer trips last longer, but none is instantaneous. */
export const TIME_ON_SCREEN = { min: 0.7, max: 1.4 }
/** Simulated milliseconds shown in one second. */
export const PLAYBACK_RATE = 50
