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
import type { Vec3 } from "@/components/scene/topology";
import type { Playback } from "@/lib/web/playback";
import type { Message, NodeId, Phase } from "@/lib/web/visit";

import { PHASES } from "./phases";

const Laptop = DEVICES.laptop;
const Server = DEVICES.server;

const VIEW = { width: 19, height: 15.5 };
const SERVER_SCALE = 0.55;

const NODES: Record<NodeId, { label: string; position: Vec3 }> = {
  client: { label: "Seu computador", position: onScreen(-6.6, 2.4) },
  resolver: { label: "Resolvedor", position: onScreen(-1.6, -2) },
  root: { label: "Raiz", position: onScreen(6.4, -3.8) },
  tld: { label: "Domínio de topo", position: onScreen(6.4, 0.4) },
  authoritative: { label: "Autoritativo", position: onScreen(6.4, 4.6) },
  web: { label: "Servidor web", position: onScreen(0.6, 4.6) },
};
const NODE_IDS = Object.keys(NODES) as NodeId[];

const LINKS: readonly (readonly [NodeId, NodeId])[] = [
  ["client", "resolver"],
  ["resolver", "root"],
  ["resolver", "tld"],
  ["resolver", "authoritative"],
  ["client", "web"],
];

const ANCHORS: Record<string, Vec3> = Object.fromEntries(
  NODE_IDS.map((id) => {
    const [x, , z] = NODES[id].position;
    return [id, [x, id === "client" ? 2.7 : 3.2, z]];
  }),
);

const COLORS = Object.fromEntries(PHASES.map(({ id, color }) => [id, new Color(color)])) as Record<Phase, Color>;

function drawMessage({ messages, index, progress }: Playback, place: PlaceCube) {
  const message = messages[index];
  if (!message) return;
  const [from, to] = [NODES[message.from].position, NODES[message.to].position];
  place(
    [MathUtils.lerp(from[0], to[0], progress), 1.2, MathUtils.lerp(from[2], to[2], progress)],
    0.75,
    COLORS[message.phase],
  );
}

type ApplicationStageProps = StageProps & {
  playback: Playback;
  /** Message in transit, if any. */
  current: Message | undefined;
};

/** Everyone who takes part in a visit: the DNS servers on the right, the site at the bottom. */
export default function ApplicationStage({ playback, current, ...stage }: ApplicationStageProps) {
  const elementsRef = useRef<AnchoredElements>({});
  const isTalking = (id: NodeId) => id === current?.from || id === current?.to;

  const labels = (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {NODE_IDS.map((id) => (
        <span
          key={id}
          ref={(element) => {
            elementsRef.current[id] = element;
          }}
          className="node-label font-semibold"
          data-settled={!current || isTalking(id)}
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
      <Block size={[18, 0.3, 24]} position={onScreen(0, 0.4, -0.15)} rotation={[0, Math.PI / 4, 0]} color={PALETTE.plate} />
      {LINKS.map(([a, b]) => {
        const active = isTalking(a) && isTalking(b);
        return (
          <Cable
            key={`${a}-${b}`}
            from={NODES[a].position}
            to={NODES[b].position}
            color={active ? PALETTE.outline : PALETTE.cable}
            thickness={active ? 0.22 : 0.14}
            glowing
          />
        );
      })}
      {NODE_IDS.map((id) => (
        <group key={id} position={NODES[id].position} scale={id === "client" ? 1 : SERVER_SCALE}>
          {id === "client" ? <Laptop /> : <Server />}
        </group>
      ))}
      <Cubes draw={(place) => drawMessage(playback, place)} />
    </FreeCameraStage>
  );
}
