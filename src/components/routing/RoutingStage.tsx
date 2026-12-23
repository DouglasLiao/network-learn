"use client";

import { useRef } from "react";
import { Color, MathUtils } from "three";

import FreeCameraStage from "@/components/lesson/FreeCameraStage";
import type { StageProps } from "@/components/lesson/LessonStage";
import AnchorProjector, { type AnchoredElements } from "@/components/scene/AnchorProjector";
import Block from "@/components/scene/Block";
import Cable from "@/components/scene/Cable";
import Cubes, { type PlaceCube } from "@/components/scene/Cubes";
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
const ALIVE = new Color(PALETTE.packet);
const LOST = new Color(PALETTE.threat);

const between = (a: Vec3, b: Vec3, t: number, height = 0): Vec3 => [
  MathUtils.lerp(a[0], b[0], t),
  height,
  MathUtils.lerp(a[2], b[2], t),
];

const ANCHORS: Record<string, Vec3> = Object.fromEntries([
  ...ROUTERS.map((id) => [id, [POSITIONS[id][0], 1.9, POSITIONS[id][2]]]),
  ...INITIAL_LINKS.map(({ id, a, b }) => [id, between(POSITIONS[a], POSITIONS[b], 0.5, 0.3)]),
]);

function drawPackets({ packets }: TrafficSimulation, place: PlaceCube) {
  for (const { from, to, progress, lostFor } of packets) {
    const falling = lostFor ?? 0;
    // High enough to clear the routers at both ends.
    const height = 1.35 - falling * 2.5;
    place(
      between(POSITIONS[from as keyof typeof POSITIONS], POSITIONS[to as keyof typeof POSITIONS], progress, height),
      0.6 * (1 - falling / 0.6),
      lostFor === null ? ALIVE : LOST,
    );
  }
}

function LinkCable({ link: { a, b, up }, onRoute }: { link: Link<RouterId>; onRoute: boolean }) {
  const [from, to] = [POSITIONS[a], POSITIONS[b]];
  if (up) {
    return (
      <Cable
        from={from}
        to={to}
        color={onRoute ? PALETTE.packet : PALETTE.cable}
        thickness={onRoute ? 0.3 : 0.14}
        glowing
      />
    );
  }
  return (
    <>
      <Cable from={from} to={between(from, to, 0.36)} color={PALETTE.threat} glowing />
      <Cable from={between(from, to, 0.64)} to={to} color={PALETTE.threat} glowing />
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

      <Cable from={POSITIONS[HOST]} to={POSITIONS.A} glowing />
      <Cable from={POSITIONS.G} to={POSITIONS[SERVER]} glowing />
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
      <Cubes draw={(place) => drawPackets(traffic, place)} />
    </FreeCameraStage>
  );
}
