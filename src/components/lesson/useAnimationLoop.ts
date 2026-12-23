import { useEffect, useEffectEvent } from "react";

/** The 3D stage reads the simulations on every frame; the 2D panels need far less. */
const REFRESH_INTERVAL = 80;
/** Longest step after a stall, so a simulation does not leap forward. */
const MAX_FRAME = 0.1;

/** Advances a simulation in real time, in seconds, and refreshes the interface less often. */
export function useAnimationLoop(playing: boolean, advance: (elapsed: number) => void, refresh: () => void) {
  const onFrame = useEffectEvent(advance);
  const onRefresh = useEffectEvent(refresh);

  useEffect(() => {
    if (!playing) return;
    let previous = performance.now();
    let refreshed = previous;
    let frame = requestAnimationFrame(function tick(time) {
      onFrame(Math.min(Math.max(0, time - previous) / 1000, MAX_FRAME));
      previous = time;
      if (time - refreshed >= REFRESH_INTERVAL) {
        refreshed = time;
        onRefresh();
      }
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing]);
}
