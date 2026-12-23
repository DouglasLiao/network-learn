import Block from "@/scenes/shared/Block"
import Cable from "@/scenes/shared/Cable"
import { DEVICES } from "@/scenes/shared/devices"
import { PALETTE } from "@/scenes/shared/palette"

import { LINKS, NODE_IDS, NODES, PLATES } from "./topology"

/** The static network: ground plates, cables and devices. `wireless` takes away the cable of the computer. */
export default function NetworkMap({ wireless = false }: { wireless?: boolean }) {
  return (
    <>
      {PLATES.map(({ id, center, size }) => (
        <Block key={id} size={[size[0], 0.3, size[1]]} position={[center[0], -0.15, center[2]]} color={PALETTE.plate} />
      ))}

      {LINKS.filter(([from]) => !wireless || from !== "host").map(([from, to]) => (
        <Cable key={`${from}-${to}`} from={NODES[from].position} to={NODES[to].position} />
      ))}

      {NODE_IDS.map((id) => {
        const { kind, position } = NODES[id]
        const Device = DEVICES[kind]
        return (
          <group key={id} position={position}>
            <Device />
          </group>
        )
      })}
    </>
  )
}
