import Block from "./Block"
import { PALETTE } from "./palette"

/** A letter, seen from the front, which is where its flap is drawn. A colored one is unlit, to keep the meaning exact. */
export default function Envelope({ color }: { color?: string }) {
  return (
    <group>
      <Block size={[0.62, 0.42, 0.08]} color={color ?? PALETTE.outline} outlined={false} glowing={color !== undefined} />
      {[-1, 1].map((side) => (
        <Block
          key={side}
          size={[0.36, 0.04, 0.02]}
          position={[side * 0.15, 0.09, 0.05]}
          rotation={[0, 0, side * 0.6]}
          color={PALETTE.dark}
          outlined={false}
        />
      ))}
    </group>
  )
}
