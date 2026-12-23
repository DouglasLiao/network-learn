import { PALETTE } from "./palette";
import type { Vec3 } from "./topology";

type CableProps = {
  from: Vec3;
  to: Vec3;
  color?: string;
  thickness?: number;
  /** Unlit, so that colors with a meaning stay exact. */
  glowing?: boolean;
};

/** Straight cable on the ground between two points. */
export default function Cable({ from, to, color = PALETTE.cable, thickness = 0.12, glowing = false }: CableProps) {
  const [dx, dz] = [to[0] - from[0], to[2] - from[2]];
  return (
    <mesh position={[from[0] + dx / 2, 0.1, from[2] + dz / 2]} rotation={[0, -Math.atan2(dz, dx), 0]}>
      <boxGeometry args={[Math.hypot(dx, dz), thickness, thickness]} />
      {glowing ? <meshBasicMaterial color={color} /> : <meshLambertMaterial color={color} />}
    </mesh>
  );
}
