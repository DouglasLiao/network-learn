import { Edges } from "@react-three/drei"

import { OUTLINE_WIDTH } from "@/constants/scene"

import { PALETTE } from "./palette"
import type { Vec3 } from "./types"

type BlockProps = {
  size: Vec3
  position?: Vec3
  rotation?: Vec3
  color: string
  outlined?: boolean
  /** Unlit surfaces, for screens and LEDs. */
  glowing?: boolean
}

/** Flat-shaded box with an ink outline: the building brick of every device. */
export default function Block({
  size,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color,
  outlined = true,
  glowing = false,
}: BlockProps) {
  return (
    <mesh position={position} rotation={rotation} castShadow={!glowing} receiveShadow={!glowing}>
      <boxGeometry args={[...size]} />
      {glowing ? <meshBasicMaterial color={color} /> : <meshLambertMaterial color={color} />}
      {outlined && <Edges color={PALETTE.outline} lineWidth={OUTLINE_WIDTH} />}
    </mesh>
  )
}
