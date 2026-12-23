import { MAP_SPACING, STONES } from "@/constants/scene"
import { JOURNEYS } from "@/content/journeys"
import { readColor } from "@/lib/colors"
import Block from "@/scenes/shared/Block"

import { alongTheMaps, MAPS } from "./world"

const { count, start, end, size } = STONES

/** Path between neighbouring maps. It gives the camera something to pass by, and so the feeling of moving. */
export default function SteppingStones() {
  return JOURNEYS.slice(1).flatMap(({ id }, i) =>
    Array.from({ length: count }, (_, stone) => {
      const [x, , z] = alongTheMaps(MAP_SPACING * (i + start + ((end - start) * stone) / (count - 1)))
      return (
        <Block
          key={`${id}-${stone}`}
          size={[size, 0.3, size]}
          position={[x, -0.15, z]}
          color={readColor(MAPS[id].theme.plate)}
        />
      )
    }),
  )
}
