"use client"

import type { ReactNode } from "react"
import { Canvas } from "@react-three/fiber"

import { CAMERA_RANGE, CANVAS_DPR } from "@/constants/scene"

import Lights from "./Lights"
import { PALETTE } from "./palette"

import "./threeConsole"

/** The canvas every scene is drawn on: isometric camera, background and lights. */
export default function SceneCanvas({ children }: { children: ReactNode }) {
  return (
    <Canvas orthographic flat shadows="percentage" dpr={CANVAS_DPR} camera={CAMERA_RANGE}>
      <color attach="background" args={[PALETTE.background]} />
      <Lights />
      {children}
    </Canvas>
  )
}
