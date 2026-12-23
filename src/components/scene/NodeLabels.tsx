"use client";

import type { RefObject } from "react";

import type { AnchoredElements } from "./AnchorProjector";
import { NODE_IDS, NODES, type NodeId, type Vec3 } from "./topology";

export const LABEL_ANCHORS = Object.fromEntries(
  NODE_IDS.map((id): [NodeId, Vec3] => {
    const { position, labelHeight } = NODES[id];
    return [id, [position[0], labelHeight, position[2]]];
  }),
);

export default function NodeLabels({
  elementsRef,
  focus,
}: {
  elementsRef: RefObject<AnchoredElements>;
  focus: readonly NodeId[];
}) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {NODE_IDS.map((id) => (
        <span
          key={id}
          ref={(element) => {
            elementsRef.current[id] = element;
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
