import { LAYERS, type LayerId } from "@/constants/arrival"
import { onScreen } from "@/scenes/shared/isometric"
import type { Vec3, View } from "@/scenes/shared/types"

export const VIEW: View = { width: 21, height: 11.5 }
export const SERVER = { position: onScreen(8.4, 0), scale: 0.85 }

const LEFT_EDGE = -8.4
const GAP = 0.12
export const PIECE_HEIGHT = 1.7
/** How far to the left a packet starts, and how high a removed header flies. */
export const ENTRANCE = 16
export const REMOVED_HEIGHT = 5

type Piece = { id: string, layer: LayerId, label: string, width: number }

/** In the order they appear on the wire: the frame check comes last. */
export const PIECES: readonly Piece[] = [
  { id: "eth", layer: "eth", label: LAYERS.eth.label, width: 2.4 },
  { id: "ip", layer: "ip", label: LAYERS.ip.label, width: 2.6 },
  { id: "tcp", layer: "tcp", label: LAYERS.tcp.label, width: 2.6 },
  { id: "http", layer: "http", label: LAYERS.http.label, width: 3.8 },
  { id: "fcs", layer: "eth", label: "FCS", width: 1.4 },
]

/** Centers along the screen, for a train that starts at the left edge. */
export const CENTERS = PIECES.map(({ width }, i) =>
  PIECES.slice(0, i).reduce((left, piece) => left + piece.width + GAP, LEFT_EDGE) + width / 2,
)

export const ANCHORS: Record<string, Vec3> = Object.fromEntries(
  PIECES.map(({ id }, i) => [id, onScreen(CENTERS[i], 0, PIECE_HEIGHT + 1)]),
)
