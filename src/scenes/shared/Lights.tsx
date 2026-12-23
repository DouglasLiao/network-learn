import { SHADOW_AREA } from "@/constants/scene"

import { PALETTE } from "./palette"

/** Flat daylight with one shadow direction, shared by every scene. */
export default function Lights() {
  return (
    <>
      <hemisphereLight args={[PALETTE.light, PALETTE.groundLight, 1.7]} />
      <directionalLight
        position={[-6, 24, 14]}
        intensity={2.1}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-SHADOW_AREA}
        shadow-camera-right={SHADOW_AREA}
        shadow-camera-top={SHADOW_AREA}
        shadow-camera-bottom={-SHADOW_AREA}
        shadow-camera-far={80}
        shadow-normalBias={0.04}
      />
    </>
  )
}
