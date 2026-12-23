"use client";

import type { RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Vector3 } from "three";

import { NODE_IDS, NODES, type NodeId } from "./topology";

export type LabelElements = Partial<Record<NodeId, HTMLElement | null>>;

const anchor = new Vector3();

/** Keeps the DOM labels glued to their devices. Must run after the camera moved. */
export function LabelProjector({ labelsRef }: { labelsRef: RefObject<LabelElements> }) {
  useFrame(({ camera, size }) => {
    camera.updateMatrixWorld();
    for (const id of NODE_IDS) {
      const element = labelsRef.current[id];
      if (!element) continue;
      const { position, labelHeight } = NODES[id];
      anchor.set(position[0], labelHeight, position[2]).project(camera);
      const x = ((anchor.x + 1) / 2) * size.width;
      const y = ((1 - anchor.y) / 2) * size.height;
      element.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    }
  });
  return null;
}

/** Labels as plain DOM next to the canvas, so they use the page fonts and stay sharp. */
export default function NodeLabels({
  labelsRef,
  focus,
}: {
  labelsRef: RefObject<LabelElements>;
  focus: readonly NodeId[];
}) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {NODE_IDS.map((id) => (
        <span
          key={id}
          ref={(element) => {
            labelsRef.current[id] = element;
          }}
          className="node-label"
          data-visible={focus.includes(id)}
        >
          {NODES[id].label}
        </span>
      ))}
    </div>
  );
}
