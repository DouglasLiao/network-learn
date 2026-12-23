"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, Object3D, type InstancedMesh, Color } from "three";

import FreeCameraStage from "@/components/lesson/FreeCameraStage";
import type { StageProps } from "@/components/lesson/LessonStage";
import AnchorProjector, { type AnchoredElements } from "@/components/scene/AnchorProjector";
import Block from "@/components/scene/Block";
import { DEVICES } from "@/components/scene/devices";
import { PALETTE } from "@/components/scene/palette";
import type { Vec3 } from "@/components/scene/topology";
import type { Link, Step } from "@/lib/routing/dijkstra";
import type { TrafficSimulation } from "@/lib/routing/traffic";

import { HOST, INITIAL_LINKS, POSITIONS, ROUTERS, SERVER, type RouterId } from "./network";

const Router = DEVICES["core-router"];
const Laptop = DEVICES.laptop;
const Server = DEVICES.server;

const VIEW = { width: 21.6, height: 14.5 };
const MAX_PACKETS = 64;
const ALIVE = new Color(PALETTE.packet);
const LOST = new Color(PALETTE.threat);

const middle = (a: Vec3, b: Vec3, height: number): Vec3 => [(a[0] + b[0]) / 2, height, (a[2] + b[2]) / 2];

const ANCHORS: Record<string, Vec3> = Object.fromEntries([
  ...ROUTERS.map((id) => [id, [POSITIONS[id][0], 1.9, POSITIONS[id][2]]]),
  ...INITIAL_LINKS.map(({ id, a, b }) => [id, middle(POSITIONS[a], POSITIONS[b], 0.3)]),
]);

const dummy = new Object3D();

function Packets({ traffic }: { traffic: TrafficSimulation }) {
  const meshRef = useRef<InstancedMesh>(null);

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const packets = traffic.packets.slice(0, MAX_PACKETS);

    packets.forEach(({ from, to, progress, lostFor }, i) => {
      const [x1, , z1] = POSITIONS[from as keyof typeof POSITIONS];
      const [x2, , z2] = POSITIONS[to as keyof typeof POSITIONS];
      const falling = lostFor ?? 0;
      dummy.position.set(
        MathUtils.lerp(x1, x2, progress),
        // High enough to clear the routers at both ends.
        1.35 - falling * 2.5,
        MathUtils.lerp(z1, z2, progress),
      );
      dummy.scale.setScalar(0.6 * Math.max(0.001, 1 - falling / 0.6));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, lostFor === null ? ALIVE : LOST);
    });

    mesh.count = packets.length;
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

function Cable({ from, to, color, thick = false }: { from: Vec3; to: Vec3; color: string; thick?: boolean }) {
  const [dx, dz] = [to[0] - from[0], to[2] - from[2]];
  const size = thick ? 0.3 : 0.14;
  return (
    <mesh position={middle(from, to, 0.1)} rotation={[0, -Math.atan2(dz, dx), 0]}>
      <boxGeometry args={[Math.hypot(dx, dz), size, size]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

const between = (a: Vec3, b: Vec3, t: number): Vec3 => [MathUtils.lerp(a[0], b[0], t), 0, MathUtils.lerp(a[2], b[2], t)];

function LinkCable({ link: { a, b, up }, onRoute }: { link: Link<RouterId>; onRoute: boolean }) {
  const [from, to] = [POSITIONS[a], POSITIONS[b]];
  if (up) return <Cable from={from} to={to} color={onRoute ? PALETTE.packet : PALETTE.cable} thick={onRoute} />;
  return (
    <>
      <Cable from={from} to={between(from, to, 0.36)} color={PALETTE.threat} />
      <Cable from={between(from, to, 0.64)} to={to} color={PALETTE.threat} />
    </>
  );
}

type RoutingStageProps = StageProps & {
  traffic: TrafficSimulation;
  links: readonly Link<RouterId>[];
  route: readonly RouterId[];
  step: Step<RouterId>;
  selectedId: string;
  onSelect: (id: string) => void;
};

/** The network being routed. Links are chosen by clicking on their cost. */
export default function RoutingStage({
  traffic,
  links,
  route,
  step,
  selectedId,
  onSelect,
  ...stage
}: RoutingStageProps) {
  const elementsRef = useRef<AnchoredElements>({});
  const anchor = (id: string) => (element: HTMLElement | null) => {
    elementsRef.current[id] = element;
  };
  const isOnRoute = ({ a, b }: Link<RouterId>) =>
    route.some((id, i) => (id === a && route[i + 1] === b) || (id === b && route[i + 1] === a));

  const labels = (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {ROUTERS.map((id) => (
        <span
          key={id}
          ref={anchor(id)}
          aria-hidden="true"
          className="node-label font-semibold"
          data-settled={step.settled.includes(id)}
        >
          {`${id}: ${step.distance[id] === Infinity ? "∞" : step.distance[id]}`}
        </span>
      ))}
      {links.map(({ id, a, b, cost, up }) => (
        <button
          key={id}
          ref={anchor(id)}
          type="button"
          aria-pressed={id === selectedId}
          aria-label={`Enlace ${a}–${b}, ${up ? `custo ${cost}` : "fora do ar"}`}
          onClick={() => onSelect(id)}
          className="link-cost"
          data-up={up}
        >
          {up ? cost : "×"}
        </button>
      ))}
    </div>
  );

  return (
    <FreeCameraStage view={VIEW} overlay={labels} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />

      {/* Turned to face the camera, like the graph layout. */}
      <Block size={[21, 0.3, 24]} position={[0, -0.15, 0]} rotation={[0, Math.PI / 4, 0]} color={PALETTE.plate} />

      <Cable from={POSITIONS[HOST]} to={POSITIONS.A} color={PALETTE.cable} />
      <Cable from={POSITIONS.G} to={POSITIONS[SERVER]} color={PALETTE.cable} />
      {links.map((link) => (
        <LinkCable key={link.id} link={link} onRoute={isOnRoute(link)} />
      ))}

      {ROUTERS.map((id) => (
        <group key={id} position={POSITIONS[id]}>
          <Router />
        </group>
      ))}
      <group position={POSITIONS[HOST]}>
        <Laptop />
      </group>
      <group position={POSITIONS[SERVER]}>
        <Server />
      </group>
      <Packets traffic={traffic} />
    </FreeCameraStage>
  );
}
