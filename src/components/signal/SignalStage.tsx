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
import { attenuation, createNoise } from "@/lib/signal/channel";
import type { RepeatingLine } from "@/lib/signal/line";

const Laptop = DEVICES.laptop;
const Server = DEVICES.server;

const VIEW = { width: 20, height: 12 };
const SERVER_SCALE = 0.7;
const SENDER = onScreen(-8, 0);
const RECEIVER = onScreen(8, 0);
const MIDDLE = onScreen(0, 0);

const WAVE = { start: -6.2, end: 6.9, points: 200, height: 3.6, amplitude: 2 };
const HIGH = new Color("#ecd66a");
const LOW = new Color("#45c4b5");

const nextNoise = createNoise(1);
const NOISE = Array.from({ length: 997 }, nextNoise);

const ANCHORS: Record<string, Vec3> = {
  sender: [SENDER[0], 2.8, SENDER[2]],
  middle: onScreen(0, 1.5),
  receiver: [RECEIVER[0], 3.9, RECEIVER[2]],
};

/** The voltage at each point of the cable, right now. */
function drawWave({ progress, state: { config, transmission } }: RepeatingLine, place: PlaceCube) {
  const { distance, noise, repeater } = config;
  const { sent } = transmission;
  const step = Math.floor(progress * WAVE.points);
  for (let i = 0; i < WAVE.points; i++) {
    const position = i / WAVE.points;
    const sinceRebuilt = repeater ? position % 0.5 : position;
    const level = sent[Math.floor(MathUtils.euclideanModulo(progress - position, 1) * sent.length)];
    const voltage = level * attenuation(sinceRebuilt * distance) + NOISE[(i * 7 + step * 13) % NOISE.length] * noise;
    const [x, , z] = onScreen(MathUtils.lerp(WAVE.start, WAVE.end, position), 0);
    place([x, WAVE.height + voltage * WAVE.amplitude, z], 0.16, level > 0 ? HIGH : LOW);
  }
}

/** A cable with the signal drawn over it, as an oscilloscope would show it. */
export default function SignalStage({ line, ...stage }: StageProps & { line: RepeatingLine }) {
  const elementsRef = useRef<AnchoredElements>({});
  const { distance, repeater } = line.state.config;
  const labels = [
    { id: "sender", text: "Remetente" },
    { id: "middle", text: repeater ? `Repetidor a ${distance / 2} m` : `${distance} m de cabo` },
    { id: "receiver", text: "Destinatário" },
  ];

  const overlay = (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {labels.map(({ id, text }) => (
        <span
          key={id}
          ref={(element) => {
            elementsRef.current[id] = element;
          }}
          className="node-label font-semibold"
        >
          {text}
        </span>
      ))}
    </div>
  );

  return (
    <FreeCameraStage view={VIEW} overlay={overlay} {...stage}>
      <AnchorProjector anchors={ANCHORS} elementsRef={elementsRef} />

      {/* Turned to face the camera, like the cable. */}
      <Block size={[19.4, 0.3, 7]} position={[0, -0.15, 0]} rotation={[0, Math.PI / 4, 0]} color={PALETTE.plate} />
      <Cable from={SENDER} to={RECEIVER} thickness={0.2} glowing />
      <group position={SENDER}>
        <Laptop />
      </group>
      <group position={RECEIVER} scale={SERVER_SCALE}>
        <Server />
      </group>
      {repeater && (
        <group position={MIDDLE}>
          <Block size={[1.1, 0.7, 1.1]} position={[0, 0.35, 0]} color={PALETTE.switch} />
          <Block size={[0.3, 0.12, 0.02]} position={[0, 0.4, 0.57]} color={PALETTE.led} outlined={false} glowing />
        </group>
      )}
      <Cubes draw={(place) => drawWave(line, place)} />
    </FreeCameraStage>
  );
}
