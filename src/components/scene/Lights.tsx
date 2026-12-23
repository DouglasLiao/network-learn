/** Flat daylight with one shadow direction, shared by every scene. */
export default function Lights() {
  return (
    <>
      <hemisphereLight args={["#ffffff", "#5b7488", 1.7]} />
      <directionalLight
        position={[-6, 24, 14]}
        intensity={2.1}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={26}
        shadow-camera-bottom={-26}
        shadow-camera-far={80}
        shadow-normalBias={0.04}
      />
    </>
  );
}
