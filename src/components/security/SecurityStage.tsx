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
import { onScreen } from "@/components/scene/isometric";
import { PALETTE } from "@/components/scene/palette";
import type { DeviceKind, Vec3 } from "@/components/scene/topology";
import type { NodeId, Perimeter } from "@/lib/firewall/perimeter";

const VIEW = { width: 20, height: 16 };

const NODES: Record<NodeId, { label: string; kind: DeviceKind; position: Vec3; scale: number; labelHeight: number }> = {
  visitor: { label: "Visitante", kind: "laptop", position: onScreen(-7.6, -3.6), scale: 0.7, labelHeight: 2 },
  admin: { label: "Administrador", kind: "laptop", position: onScreen(-7.6, 0.5), scale: 0.7, labelHeight: 2 },
  attacker: { label: "Atacante", kind: "laptop", position: onScreen(-7.6, 4.6), scale: 0.7, labelHeight: 2 },
  site: { label: "Outro site", kind: "server", position: onScreen(-2.6, 5), scale: 0.5, labelHeight: 2.9 },
  router: { label: "Espião", kind: "core-router", position: onScreen(-2.6, 0.5), scale: 1, labelHeight: 1.9 },
  firewall: { label: "Firewall", kind: "firewall", position: onScreen(2.2, 0.5), scale: 0.8, labelHeight: 3 },
  server: { label: "Servidor", kind: "server", position: onScreen(7.4, -2), scale: 0.6, labelHeight: 3.4 },
  employee: { label: "Funcionário", kind: "laptop", position: onScreen(7.4, 3.8), scale: 0.7, labelHeight: 2 },
};
const NODE_IDS = Object.keys(NODES) as NodeId[];

const LINKS: readonly (readonly [NodeId, NodeId])[] = [
  ["visitor", "router"],
  ["admin", "router"],
  ["attacker", "router"],
  ["site", "router"],
  ["router", "firewall"],
  ["firewall", "server"],
  ["firewall", "employee"],
];

const ANCHORS: Record<string, Vec3> = Object.fromEntries(
  NODE_IDS.map((id) => {
    const { position, labelHeight } = NODES[id];
    return [id, [position[0], labelHeight, position[2]]];
  }),
);

const WANTED = new Color("#45c4b5");
const ATTACK = new Color(PALETTE.threat);

function drawTravelers({ travelers }: Perimeter, place: PlaceCube) {
  for (const { route, leg, progress, droppedFor, wanted } of travelers) {
    const [from, to] = [NODES[route[leg]].position, NODES[route[leg + 1]].position];
    const falling = droppedFor ?? 0;
    place(
      [MathUtils.lerp(from[0], to[0], progress), 1.1 - falling * 2, MathUtils.lerp(from[2], to[2], progress)],
      0.6 * (1 - falling / 0.6),
      wanted ? WANTED : ATTACK,
    );
  }
}

/** The Internet on the left, the company on the right, and one gate between them. */
export default function SecurityStage({ perimeter, ...stage }: StageProps & { perimeter: Perimeter }) {
  const elementsRef = useRef<AnchoredElements>({});

  const labels = (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {NODE_IDS.map((id) => (
        <span
          key={id}
          ref={(element) => {
            elementsRef.current[id] = element;
          }}
          className="node-label font-semibold"
        >
          {NODES[id].label}
        </span>
      ))}
    </div>
  );

  return (
    <FreeCameraStage view={VIEW} overlay={labels} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />

      {/* Turned to face the camera, like the layout. */}
      <Block
        size={[10.2, 0.3, 22]}
        position={onScreen(-4.6, 0.6, -0.15)}
        rotation={[0, Math.PI / 4, 0]}
        color={PALETTE.plate}
      />
      <Block
        size={[6, 0.3, 22]}
        position={onScreen(6.6, 0.6, -0.15)}
        rotation={[0, Math.PI / 4, 0]}
        color={PALETTE.plate}
      />
      {LINKS.map(([a, b]) => (
        <Cable key={`${a}-${b}`} from={NODES[a].position} to={NODES[b].position} thickness={0.14} glowing />
      ))}
      {NODE_IDS.map((id) => {
        const { kind, position, scale } = NODES[id];
        const Device = DEVICES[kind];
        return (
          <group key={id} position={position} scale={scale}>
            <Device />
          </group>
        );
      })}
      <Cubes draw={(place) => drawTravelers(perimeter, place)} />
    </FreeCameraStage>
  );
}
