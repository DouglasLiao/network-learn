import { useState } from "react";

import { useAnimationLoop } from "@/components/lesson/useAnimationLoop";
import { TcpSimulation } from "@/lib/tcp/simulation";

const ROUND_TRIPS_PER_SECOND = 0.5;

export function useTcpSimulation({ playing, speed }: { playing: boolean; speed: number }) {
  const [simulation, setSimulation] = useState(() => new TcpSimulation());
  const [snapshot, setSnapshot] = useState(() => simulation.snapshot());

  useAnimationLoop(
    playing,
    (elapsed) => simulation.advance(elapsed * ROUND_TRIPS_PER_SECOND * speed),
    () => setSnapshot(simulation.snapshot()),
  );

  const configure = (options: { receiverWindow?: number; lossRate?: number }) => {
    Object.assign(simulation, options);
    setSnapshot(simulation.snapshot());
  };

  const restart = () => {
    const { receiverWindow, lossRate } = simulation;
    const next = new TcpSimulation({ receiverWindow, lossRate });
    setSimulation(next);
    setSnapshot(next.snapshot());
  };

  return { simulation, snapshot, configure, restart };
}
