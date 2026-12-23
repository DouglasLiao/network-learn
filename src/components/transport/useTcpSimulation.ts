import { useCallback, useEffect, useState } from "react";

import { DEFAULT_OPTIONS, TcpSimulation } from "@/lib/tcp/simulation";

const ROUND_TRIPS_PER_SECOND = 0.5;
/** The 3D stage reads the simulation on every frame; the 2D panels need far less. */
const REFRESH_INTERVAL = 80;
/** Longest step after a stall, so the simulation does not leap forward. */
const MAX_FRAME = 0.1;

export function useTcpSimulation({ playing, speed }: { playing: boolean; speed: number }) {
  const [simulation, setSimulation] = useState(() => new TcpSimulation());
  const [snapshot, setSnapshot] = useState(() => simulation.snapshot());

  useEffect(() => {
    if (!playing) return;
    let previous = performance.now();
    let refreshed = previous;
    let frame = requestAnimationFrame(function tick(time) {
      const elapsed = Math.min(Math.max(0, time - previous) / 1000, MAX_FRAME);
      previous = time;
      simulation.advance(elapsed * ROUND_TRIPS_PER_SECOND * speed);
      if (time - refreshed >= REFRESH_INTERVAL) {
        refreshed = time;
        setSnapshot(simulation.snapshot());
      }
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, simulation, speed]);

  const configure = useCallback(
    (options: { receiverWindow?: number; lossRate?: number }) => {
      Object.assign(simulation, options);
      setSnapshot(simulation.snapshot());
    },
    [simulation],
  );

  const restart = useCallback(() => {
    const { receiverWindow, lossRate } = simulation;
    const next = new TcpSimulation({ receiverWindow, lossRate, seed: DEFAULT_OPTIONS.seed });
    setSimulation(next);
    setSnapshot(next.snapshot());
  }, [simulation]);

  return { simulation, snapshot, configure, restart };
}
