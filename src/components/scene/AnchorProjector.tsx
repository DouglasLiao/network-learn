"use client";

import type { RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Vector3 } from "three";

import type { Vec3 } from "./topology";

export type AnchoredElements = Record<string, HTMLElement | null>;

const point = new Vector3();

/**
 * Keeps DOM elements glued to world positions. The elements live next to the canvas, so they use
 * the page fonts and can be real controls. Must run after the camera moved.
 */
export default function AnchorProjector({
  anchors,
  elementsRef,
}: {
  anchors: Readonly<Record<string, Vec3>>;
  elementsRef: RefObject<AnchoredElements>;
}) {
  useFrame(({ camera, size }) => {
    camera.updateMatrixWorld();
    for (const id in anchors) {
      const element = elementsRef.current[id];
      if (!element) continue;
      point.set(...anchors[id]).project(camera);
      const x = ((point.x + 1) / 2) * size.width;
      const y = ((1 - point.y) / 2) * size.height;
      element.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    }
  });
  return null;
}
