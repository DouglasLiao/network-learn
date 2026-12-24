"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { Canvas, type RootState } from "@react-three/fiber"

import { CAMERA_RANGE, CANVAS_DPR, CONTEXT_RECOVERY_TIME } from "@/constants/scene"

import Lights from "./Lights"

import "./threeConsole"

type LiveCanvasProps = {
  /** The browser took the graphics away and did not give them back. */
  onLost: () => void
  children: ReactNode
}

function LiveCanvas({ onLost, children }: LiveCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef<RootState>(null)

  // The effect runs again when a page that was hidden comes back, so a loss in the meantime is noticed too.
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const update = () => {
      clearTimeout(timer)
      const lost = stateRef.current?.gl.getContext().isContextLost() ?? false
      // Browsers paint a canvas without graphics in white. Hidden, it shows the background of the page.
      canvas.style.visibility = lost ? "hidden" : ""
      // In a tab out of sight, a new canvas could take the graphics from the tab in use.
      if (lost && canvas.isConnected && !document.hidden) timer = setTimeout(onLost, CONTEXT_RECOVERY_TIME)
    }
    update()
    canvas.addEventListener("webglcontextlost", update)
    canvas.addEventListener("webglcontextrestored", update)
    document.addEventListener("visibilitychange", update)
    return () => {
      clearTimeout(timer)
      canvas.removeEventListener("webglcontextlost", update)
      canvas.removeEventListener("webglcontextrestored", update)
      document.removeEventListener("visibilitychange", update)
    }
  }, [onLost])

  return (
    <Canvas
      ref={canvasRef}
      onCreated={(state) => {
        stateRef.current = state
      }}
      orthographic
      flat
      shadows="percentage"
      dpr={CANVAS_DPR}
      camera={CAMERA_RANGE}
    >
      <Lights />
      {children}
    </Canvas>
  )
}

/**
 * The canvas every scene is drawn on: isometric camera and lights. Transparent, so the page paints the background.
 *
 * The browser may take the graphics away at any time: a driver that restarts, a computer that wakes up, too many tabs
 * with 3D. If they do not come back on their own, a new canvas replaces the old one. The simulation is not in it, so
 * nothing is lost but the angle of the camera.
 */
export default function SceneCanvas({ children }: { children: ReactNode }) {
  const [canvas, setCanvas] = useState(0)
  // Stable, since a running simulation renders this often and would keep putting the recovery off.
  const replace = useCallback(() => setCanvas((current) => current + 1), [])

  return (
    <LiveCanvas key={canvas} onLost={replace}>
      {children}
    </LiveCanvas>
  )
}
