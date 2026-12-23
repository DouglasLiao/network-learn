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
import type { LanFrame, Outcome, SwitchedLan } from "@/lib/link/switched-lan";

import { HOSTS, portOf, POSITIONS, SWITCH_POSITION, type HostId } from "./lan";

const Laptop = DEVICES.laptop;
const Switch = DEVICES.switch;

const VIEW = { width: 17.5, height: 16 };

const GOOD = new Color("#a996f5");
const DAMAGED = new Color(PALETTE.threat);
const IGNORED = new Color("#9fb0b8");

const OUTCOME_TEXT: Record<Outcome, string> = {
  delivered: "recebeu",
  "delivered-corrupted": "recebeu com erro",
  ignored: "ignorou",
};

const ANCHORS: Record<string, Vec3> = {
  switch: [0, 2.4, 0],
  ...Object.fromEntries(HOSTS.map((id) => [id, [POSITIONS[id][0], 2.7, POSITIONS[id][2]]])),
};

function colorOf({ direction, corrupted, progress, discardedFor }: LanFrame) {
  if (discardedFor !== null && direction === "to-host") return IGNORED;
  // Noise hits halfway through the first cable.
  return corrupted && (direction === "to-host" || progress > 0.5) ? DAMAGED : GOOD;
}

function drawFrames({ frames }: SwitchedLan, place: PlaceCube) {
  for (const frame of frames) {
    const [x, , z] = POSITIONS[frame.host as HostId];
    const fromSwitch = frame.direction === "to-host" ? frame.progress : 1 - frame.progress;
    const falling = frame.discardedFor ?? 0;
    place(
      // High enough to clear the switch.
      [MathUtils.lerp(0, x, fromSwitch), 1.6 - falling * 2.5, MathUtils.lerp(0, z, fromSwitch)],
      0.7 * (1 - falling / 0.6),
      colorOf(frame),
    );
  }
}

type LinkStageProps = StageProps & {
  lan: SwitchedLan;
  outcomes: Readonly<Record<string, Outcome>>;
};

/** Four computers around one switch. Labels tell what each one did with the latest frame. */
export default function LinkStage({ lan, outcomes, ...stage }: LinkStageProps) {
  const elementsRef = useRef<AnchoredElements>({});
  const anchor = (id: string) => (element: HTMLElement | null) => {
    elementsRef.current[id] = element;
  };

  const labels = (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <span
        ref={(element) => {
          elementsRef.current.switch = element;
        }}
        className="node-label font-semibold"
      >
        Switch
      </span>
      {HOSTS.map((id) => {
        const outcome = outcomes[id];
        return (
          <span key={id} ref={anchor(id)} className="node-label font-semibold" data-outcome={outcome}>
            {`${id}: ${outcome ? OUTCOME_TEXT[outcome] : `porta ${portOf(id)}`}`}
          </span>
        );
      })}
    </div>
  );

  return (
    <FreeCameraStage view={VIEW} overlay={labels} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />

      {/* Turned to face the camera, like the layout. */}
      <Block size={[16.5, 0.3, 17]} position={[0, -0.15, 0]} rotation={[0, Math.PI / 4, 0]} color={PALETTE.plate} />
      {HOSTS.map((id) => (
        <Cable key={id} from={SWITCH_POSITION} to={POSITIONS[id]} thickness={0.14} glowing />
      ))}
      {HOSTS.map((id) => (
        <group key={id} position={POSITIONS[id]}>
          <Laptop />
        </group>
      ))}
      <group position={SWITCH_POSITION} scale={1.3}>
        <Switch />
      </group>
      <Cubes draw={(place) => drawFrames(lan, place)} />
    </FreeCameraStage>
  );
}
