export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"
/** Same breakpoint as Tailwind's `lg`, where lessons become a fixed screen. */
export const DESKTOP_QUERY = "(min-width: 64rem)"

/** Milliseconds between updates of the 2D panels. The 3D stage reads the simulations on every frame. */
export const PANEL_REFRESH_INTERVAL = 80
/** Longest step of a simulation after a stall, in seconds, so that it does not leap forward. */
export const MAX_FRAME_TIME = 0.1

/** Pixels taken by the missions panel over the stage, margins included. */
export const MISSIONS_PANEL_WIDTH = 300

/** Milliseconds that the journey stays at a stop before the address changes to it. */
export const STOP_ADDRESS_DELAY = 300

/** Share of the screen that a scroll has to cover to move on to the next stop, instead of going back. */
export const SETTLE_THRESHOLD = 0.05

/** Element id that links the guide of the journey to the buttons that open it. */
export const GUIDE_ID = "guia"
