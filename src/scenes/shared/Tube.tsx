import { Edges } from "@react-three/drei"

import type { Vec3 } from "./types"

type TubeProps = { from: Vec3, to: Vec3, color: string, width?: number }

/** Translucent passage between two points at the same height, for what travels hidden from the outside. */
export default function Tube({ from, to, color, width = 1.3 }: TubeProps) {
  const [dx, dz] = [to[0] - from[0], to[2] - from[2]]
  return (
    <mesh position={[from[0] + dx / 2, from[1], from[2] + dz / 2]} rotation={[0, -Math.atan2(dz, dx), 0]}>
      <boxGeometry args={[Math.hypot(dx, dz), width, width]} />
      <meshBasicMaterial color={color} transparent opacity={0.16} depthWrite={false} />
      <Edges color={color} lineWidth={1.5} />
    </mesh>
  )
}
