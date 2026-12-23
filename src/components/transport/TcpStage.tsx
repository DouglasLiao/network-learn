"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import { OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RotateCcw, RotateCw, SquareDashed, ZoomIn, ZoomOut } from "lucide-react";
import { Color, MathUtils, Object3D, OrthographicCamera, type InstancedMesh } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

import Block from "@/components/scene/Block";
import { DEVICES } from "@/components/scene/devices";
import { ISOMETRIC_OFFSET } from "@/components/scene/isometric";
import Lights from "@/components/scene/Lights";
import { PALETTE } from "@/components/scene/palette";
import type { TcpSimulation } from "@/lib/tcp/simulation";

const Laptop = DEVICES.laptop;
const Server = DEVICES.server;

const HOST_X = -8.5;
const SERVER_X = 8.5;
const LANE_START = -6.6;
const LANE_END = 7;
const DATA_LANE = 0.75;
const ACK_LANE = -0.75;
const MAX_PACKETS = 256;
const VIEW = { width: 18.5, height: 12.5 };
const TARGET = [0, 0.8, 0] as const;

const COLORS = {
  data: new Color("#ff8462"),
  retransmission: new Color(PALETTE.packet),
  ack: new Color("#45c4b5"),
  lost: new Color(PALETTE.threat),
};

const dummy = new Object3D();

function Packets({ simulation }: { simulation: TcpSimulation }) {
  const meshRef = useRef<InstancedMesh>(null);

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const { now, packets } = simulation;
    let count = 0;

    for (const { kind, sentAt, arrivesAt, lostAt, retransmission } of packets) {
      if (now < sentAt || count === MAX_PACKETS) continue;
      const lost = lostAt !== null && now >= lostAt;
      const travelled = ((lost ? Math.max(lostAt, sentAt) : now) - sentAt) / (arrivesAt - sentAt);
      const falling = lost ? (now - lostAt) * 6 : 0;
      const data = kind === "data";

      dummy.position.set(
        data ? MathUtils.lerp(LANE_START, LANE_END, travelled) : MathUtils.lerp(LANE_END, LANE_START, travelled),
        0.75 - falling,
        data ? DATA_LANE : ACK_LANE,
      );
      dummy.scale.setScalar((data ? 0.62 : 0.32) * Math.max(0.001, 1 - falling / 1.5));
      dummy.updateMatrix();
      mesh.setMatrixAt(count, dummy.matrix);
      mesh.setColorAt(count, lost ? COLORS.lost : !data ? COLORS.ack : retransmission ? COLORS.retransmission : COLORS.data);
      count++;
    }

    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, MAX_PACKETS]} frustumCulled={false} castShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshLambertMaterial emissive="#ffffff" emissiveIntensity={0.08} />
    </instancedMesh>
  );
}

type View = {
  rotate: (angle: number) => void;
  zoom: (factor: number) => void;
  reset: () => void;
};

type CameraRigProps = {
  viewRef: RefObject<View | null>;
  draggable: boolean;
  /** Pixels on the right covered by an overlay; the scene is centered in what remains. */
  reservedRight: number;
};

/** Free camera around the stage. Its actions are exposed for the toolbar buttons. */
function CameraRig({ viewRef, draggable, reservedRight }: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const get = useThree((state) => state.get);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);

  const reset = useCallback(() => {
    const { camera } = get();
    const controls = controlsRef.current;
    if (!controls || !(camera instanceof OrthographicCamera)) return;
    controls.target.set(...TARGET);
    camera.position.copy(controls.target).add(ISOMETRIC_OFFSET);
    camera.zoom = Math.min((width - reservedRight) / VIEW.width, height / VIEW.height);
    camera.setViewOffset(width, height, reservedRight / 2, 0, width, height);
    camera.updateProjectionMatrix();
    controls.update();
  }, [get, height, reservedRight, width]);

  useEffect(() => {
    reset();
    viewRef.current = {
      reset,
      rotate: (angle) => {
        const controls = controlsRef.current;
        controls?.setAzimuthalAngle(controls.getAzimuthalAngle() + angle);
      },
      zoom: (factor) => {
        const { camera } = get();
        camera.zoom = MathUtils.clamp(camera.zoom * factor, 8, 160);
        camera.updateProjectionMatrix();
      },
    };
    return () => {
      viewRef.current = null;
    };
  }, [get, reset, viewRef]);

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={draggable}
      enableDamping={false}
      minZoom={8}
      maxZoom={160}
      minPolarAngle={0.2}
      maxPolarAngle={Math.PI / 2.1}
    />
  );
}

const TOOLS = [
  { label: "Girar para a esquerda", icon: RotateCcw, run: (view: View) => view.rotate(-Math.PI / 8) },
  { label: "Girar para a direita", icon: RotateCw, run: (view: View) => view.rotate(Math.PI / 8) },
  { label: "Diminuir zoom", icon: ZoomOut, run: (view: View) => view.zoom(0.8) },
  { label: "Aumentar zoom", icon: ZoomIn, run: (view: View) => view.zoom(1.25) },
  { label: "Redefinir vista", icon: SquareDashed, run: (view: View) => view.reset() },
];

/** Segments and ACKs of the running simulation, crossing between the two hosts. */
export default function TcpStage({
  simulation,
  draggable,
  reservedRight,
}: { simulation: TcpSimulation } & Omit<CameraRigProps, "viewRef">) {
  const viewRef = useRef<View>(null);

  return (
    <div className="absolute inset-0">
      <div className="absolute inset-0" aria-hidden="true">
        <Canvas orthographic flat shadows="percentage" dpr={[1, 2]} camera={{ near: 0.1, far: 200 }}>
          <color attach="background" args={[PALETTE.background]} />
          <Lights />
          <CameraRig viewRef={viewRef} draggable={draggable} reservedRight={reservedRight} />

          <Block size={[21, 0.3, 5.4]} position={[0, -0.15, 0]} color={PALETTE.plate} />
          {[DATA_LANE, ACK_LANE].map((z) => (
            <Block key={z} size={[14.6, 0.1, 0.16]} position={[0, 0.05, z]} color={PALETTE.cable} outlined={false} />
          ))}
          <group position={[HOST_X, 0, 0]}>
            <Laptop />
          </group>
          <group position={[SERVER_X, 0, 0]}>
            <Server />
          </group>
          <Packets simulation={simulation} />
        </Canvas>
      </div>

      <div role="toolbar" aria-label="Câmera" className="absolute right-3 bottom-3 flex border-2 border-ink/25 bg-panel">
        {TOOLS.map(({ label, icon: Icon, run }) => (
          <button
            key={label}
            type="button"
            title={label}
            aria-label={label}
            onClick={() => viewRef.current && run(viewRef.current)}
            className="p-2.5 hover:bg-ink hover:text-night"
          >
            <Icon aria-hidden="true" className="size-4" />
          </button>
        ))}
      </div>
    </div>
  );
}
