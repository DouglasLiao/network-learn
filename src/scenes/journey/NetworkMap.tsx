import { Edges } from "@react-three/drei"

import { OUTLINE_WIDTH } from "@/constants/scene"
import { readColor } from "@/lib/colors"
import Block from "@/scenes/shared/Block"
import Cable from "@/scenes/shared/Cable"
import { DEVICES } from "@/scenes/shared/devices"
import { PALETTE } from "@/scenes/shared/palette"

import type { JourneyMap, Plate } from "./maps/types"

const THICKNESS = 0.3

function Ground({ plate, color }: { plate: Plate, color: string }) {
  const [x, , z] = plate.center
  if ("size" in plate) {
    return <Block size={[plate.size[0], THICKNESS, plate.size[1]]} position={[x, -THICKNESS / 2, z]} color={color} />
  }
  const { radius, sides } = plate
  return (
    <mesh position={[x, -THICKNESS / 2, z]} receiveShadow>
      <cylinderGeometry args={[radius, radius, THICKNESS, sides]} />
      <meshLambertMaterial color={color} />
      <Edges color={PALETTE.outline} lineWidth={OUTLINE_WIDTH} />
    </mesh>
  )
}

/** What never moves in a map: ground plates, walls, cables and devices. */
export default function NetworkMap({ map: { theme, nodes, links, plates, walls = [] } }: { map: JourneyMap }) {
  const plateColor = readColor(theme.plate)
  const cableColor = readColor(theme.cable)
  const deviceColor = theme.device && readColor(theme.device)

  return (
    <>
      {plates.map((plate) => (
        <Ground key={plate.id} plate={plate} color={plateColor} />
      ))}
      {walls.map(({ id, center, size }) => (
        <Block key={id} size={size} position={center} color={cableColor} />
      ))}
      {links.map(([from, to]) => (
        <Cable key={`${from}-${to}`} from={nodes[from].position} to={nodes[to].position} color={cableColor} />
      ))}
      {Object.entries(nodes).map(([id, { kind, position, scale }]) => {
        const Device = DEVICES[kind]
        return (
          <group key={id} position={position} scale={scale}>
            <Device color={deviceColor} />
          </group>
        )
      })}
    </>
  )
}
