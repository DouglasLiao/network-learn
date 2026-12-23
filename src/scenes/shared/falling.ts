import { FALL_SPEED } from "@/constants/scene"

/** Height lost and size kept by a dropped packet, given how long it stays visible, in seconds. */
export const fallen = (elapsed: number | null, visibleFor: number, speed = FALL_SPEED) => ({
  drop: (elapsed ?? 0) * speed,
  scale: 1 - (elapsed ?? 0) / visibleFor,
})
