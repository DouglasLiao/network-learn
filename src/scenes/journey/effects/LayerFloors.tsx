import { readColor } from "@/lib/colors"
import Block from "@/scenes/shared/Block"
import { FACING_CAMERA } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"
import type { Vec3 } from "@/scenes/shared/types"

import { floorHeight, FLOORS } from "../maps/ping"

/** Network software as floors over the computer. The ones that the ping never enters are small and dark. */
export default function LayerFloors({ center: [x, , z] }: { center: Vec3 }) {
  return FLOORS.map(({ id, used, color }, i) => (
    <Block
      key={id}
      size={used ? [2.8, 0.2, 1] : [1.6, 0.2, 0.7]}
      position={[x, floorHeight(i), z]}
      rotation={FACING_CAMERA}
      color={used ? readColor(color) : PALETTE.dark}
    />
  ))
}
