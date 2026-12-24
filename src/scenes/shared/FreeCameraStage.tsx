"use client"

import { useCallback, useEffect, useRef, type ReactNode, type RefObject } from "react"
import { OrbitControls } from "@react-three/drei"
import { useFrame, useThree } from "@react-three/fiber"
import { useTranslations } from "next-intl"
import { RotateCcw, RotateCw, SquareDashed, ZoomIn, ZoomOut } from "lucide-react"
import { MathUtils, OrthographicCamera } from "three"
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib"

import { CAMERA_TARGET, ROTATION_STEP, ZOOM_RANGE, ZOOM_STEP } from "@/constants/scene"

import { ISOMETRIC_OFFSET } from "./camera"
import SceneCanvas from "./SceneCanvas"
import type { StageProps, View } from "./types"

type CameraActions = {
  rotate: (angle: number) => void
  zoom: (factor: number) => void
  reset: () => void
}

type CameraRigProps = StageProps & {
  viewRef: RefObject<CameraActions | null>
  /** Area to fit on screen. Must be a stable object. */
  view: View
}

/** Free camera around the stage. Its actions are exposed for the toolbar buttons. */
function CameraRig({ viewRef, view, draggable, reservedRight, speed }: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const get = useThree((state) => state.get)
  const width = useThree((state) => state.size.width)
  const height = useThree((state) => state.size.height)

  // The clock moved one frame at the usual speed. Everything that moves by it, like the waves, gets the rest here.
  useFrame(({ clock }, elapsed) => {
    clock.elapsedTime += elapsed * (speed - 1)
  })

  const reset = useCallback(() => {
    const { camera } = get()
    const controls = controlsRef.current
    if (!controls || !(camera instanceof OrthographicCamera)) return
    controls.target.set(...CAMERA_TARGET)
    camera.position.copy(controls.target).add(ISOMETRIC_OFFSET)
    camera.zoom = Math.min((width - reservedRight) / view.width, height / view.height)
    camera.setViewOffset(width, height, reservedRight / 2, 0, width, height)
    camera.updateProjectionMatrix()
    controls.update()
  }, [get, height, reservedRight, view, width])

  useEffect(() => {
    reset()
    viewRef.current = {
      reset,
      rotate: (angle) => {
        const controls = controlsRef.current
        controls?.setAzimuthalAngle(controls.getAzimuthalAngle() + angle)
      },
      zoom: (factor) => {
        const { camera } = get()
        camera.zoom = MathUtils.clamp(camera.zoom * factor, ZOOM_RANGE.min, ZOOM_RANGE.max)
        camera.updateProjectionMatrix()
      },
    }
    return () => {
      viewRef.current = null
    }
  }, [get, reset, viewRef])

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={draggable}
      enableDamping={false}
      minZoom={ZOOM_RANGE.min}
      maxZoom={ZOOM_RANGE.max}
      minPolarAngle={0.2}
      maxPolarAngle={Math.PI / 2.1}
    />
  )
}

const TOOLS = [
  { id: "left", icon: RotateCcw, run: (view: CameraActions) => view.rotate(-ROTATION_STEP) },
  { id: "right", icon: RotateCw, run: (view: CameraActions) => view.rotate(ROTATION_STEP) },
  { id: "zoomOut", icon: ZoomOut, run: (view: CameraActions) => view.zoom(1 / ZOOM_STEP) },
  { id: "zoomIn", icon: ZoomIn, run: (view: CameraActions) => view.zoom(ZOOM_STEP) },
  { id: "reset", icon: SquareDashed, run: (view: CameraActions) => view.reset() },
] as const

type FreeCameraStageProps = Omit<CameraRigProps, "viewRef"> & {
  /** Scene contents. */
  children: ReactNode
  /** DOM placed over the canvas and under the toolbar. */
  overlay?: ReactNode
}

/** Isometric canvas the reader can rotate and zoom, by dragging or with the toolbar. */
export default function FreeCameraStage({ children, overlay, ...camera }: FreeCameraStageProps) {
  const t = useTranslations("common.camera")
  const viewRef = useRef<CameraActions>(null)

  return (
    <div className="absolute inset-0">
      <div className="absolute inset-0" aria-hidden="true">
        <SceneCanvas>
          <CameraRig viewRef={viewRef} {...camera} />
          {children}
        </SceneCanvas>
      </div>

      {overlay}

      <div role="toolbar" aria-label={t("label")} className="absolute right-3 bottom-3 flex border-2 border-ink/25 bg-panel">
        {TOOLS.map(({ id, icon: Icon, run }) => (
          <button
            key={id}
            type="button"
            title={t(id)}
            aria-label={t(id)}
            onClick={() => viewRef.current && run(viewRef.current)}
            className="p-2.5 hover:bg-ink hover:text-night"
          >
            <Icon aria-hidden="true" className="size-4" />
          </button>
        ))}
      </div>
    </div>
  )
}
