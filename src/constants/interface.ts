export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"
/** Same breakpoint as Tailwind's `lg`, where lessons become a fixed screen. */
export const DESKTOP_QUERY = "(min-width: 64rem)"

/** Milliseconds between updates of the 2D panels. The 3D stage reads the simulations on every frame. */
export const PANEL_REFRESH_INTERVAL = 80
/** Speeds offered by every lab, as multiples of the usual one. */
export const SPEEDS = [0.25, 0.5, 1, 2] as const
/** Longest step of a simulation after a stall, in seconds, so that it does not leap forward. */
export const MAX_FRAME_TIME = 0.1

/** Pixels taken by the missions panel over the stage, margins included. */
export const MISSIONS_PANEL_WIDTH = 300

/** Milliseconds that a copy button says how it went. */
export const COPY_FEEDBACK_TIME = 2500

/** Milliseconds that the journey stays at a stop before the address changes to it. */
export const STOP_ADDRESS_DELAY = 300

/** Milliseconds in which another tap on the arrows of the journey continues the previous one, still scrolling. */
export const STEP_CHAIN_TIME = 700

/** Share of the screen that a scroll has to cover to move on to the next stop, instead of going back. */
export const SETTLE_THRESHOLD = 0.05
