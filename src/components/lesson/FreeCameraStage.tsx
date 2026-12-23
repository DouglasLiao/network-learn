"use client";

import { useCallback, useEffect, useRef, type ReactNode, type RefObject } from "react";
import { OrbitControls } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { RotateCcw, RotateCw, SquareDashed, ZoomIn, ZoomOut } from "lucide-react";
import { MathUtils, OrthographicCamera } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

import { ISOMETRIC_OFFSET } from "@/components/scene/isometric";
import Lights from "@/components/scene/Lights";
import { PALETTE } from "@/components/scene/palette";

const TARGET = [0, 0.8, 0] as const;

type View = {
  rotate: (angle: number) => void;
  zoom: (factor: number) => void;
  reset: () => void;
};

type CameraRigProps = {
  viewRef: RefObject<View | null>;
  /** World-space area to fit on screen. Must be a stable object. */
  view: { width: number; height: number };
  draggable: boolean;
  /** Pixels on the right covered by an overlay; the scene is centered in what remains. */
  reservedRight: number;
};

/** Free camera around the stage. Its actions are exposed for the toolbar buttons. */
function CameraRig({ viewRef, view, draggable, reservedRight }: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const get = useThree((state) => state.get);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);

  const reset = useCallback(() => {
    const { camera } = get();
    const controls = controlsRef.current;
    if (!controls || !(camera instanceof OrthographicCamera)) return;
    controls.target.set(...TARGET);
    camera.position.copy(controls.target).add(ISOMETRIC_OFFSET);
    camera.zoom = Math.min((width - reservedRight) / view.width, height / view.height);
    camera.setViewOffset(width, height, reservedRight / 2, 0, width, height);
    camera.updateProjectionMatrix();
    controls.update();
  }, [get, height, reservedRight, view, width]);

  useEffect(() => {
    reset();
    viewRef.current = {
      reset,
      rotate: (angle) => {
        const controls = controlsRef.current;
        controls?.setAzimuthalAngle(controls.getAzimuthalAngle() + angle);
      },
      zoom: (factor) => {
        const { camera } = get();
        camera.zoom = MathUtils.clamp(camera.zoom * factor, 8, 160);
        camera.updateProjectionMatrix();
      },
    };
    return () => {
      viewRef.current = null;
    };
  }, [get, reset, viewRef]);

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={draggable}
      enableDamping={false}
      minZoom={8}
      maxZoom={160}
      minPolarAngle={0.2}
      maxPolarAngle={Math.PI / 2.1}
    />
  );
}

const TOOLS = [
  { label: "Girar para a esquerda", icon: RotateCcw, run: (view: View) => view.rotate(-Math.PI / 8) },
  { label: "Girar para a direita", icon: RotateCw, run: (view: View) => view.rotate(Math.PI / 8) },
  { label: "Diminuir zoom", icon: ZoomOut, run: (view: View) => view.zoom(0.8) },
  { label: "Aumentar zoom", icon: ZoomIn, run: (view: View) => view.zoom(1.25) },
  { label: "Redefinir vista", icon: SquareDashed, run: (view: View) => view.reset() },
];

type FreeCameraStageProps = Omit<CameraRigProps, "viewRef"> & {
  /** Scene contents. */
  children: ReactNode;
  /** DOM placed over the canvas and under the toolbar. */
  overlay?: ReactNode;
};

/** Isometric canvas the reader can rotate and zoom, by dragging or with the toolbar. */
export default function FreeCameraStage({ children, overlay, ...camera }: FreeCameraStageProps) {
  const viewRef = useRef<View>(null);

  return (
    <div className="absolute inset-0">
      <div className="absolute inset-0" aria-hidden="true">
        <Canvas orthographic flat shadows="percentage" dpr={[1, 2]} camera={{ near: 0.1, far: 200 }}>
          <color attach="background" args={[PALETTE.background]} />
          <Lights />
          <CameraRig viewRef={viewRef} {...camera} />
          {children}
        </Canvas>
      </div>

      {overlay}

      <div role="toolbar" aria-label="Câmera" className="absolute right-3 bottom-3 flex border-2 border-ink/25 bg-panel">
        {TOOLS.map(({ label, icon: Icon, run }) => (
          <button
            key={label}
            type="button"
            title={label}
            aria-label={label}
            onClick={() => viewRef.current && run(viewRef.current)}
            className="p-2.5 hover:bg-ink hover:text-night"
          >
            <Icon aria-hidden="true" className="size-4" />
          </button>
        ))}
      </div>
    </div>
  );
}
