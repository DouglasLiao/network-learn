import { setConsoleFunction } from "three"

/**
 * React Three Fiber 9 creates a THREE.Clock for every canvas, and three.js deprecated that class in r183. Nothing
 * here can replace it, so this one message is dropped. Every other message still reaches the console.
 *
 * Delete this file when React Three Fiber stops using THREE.Clock.
 */
const CLOCK_NOTICE = "THREE.Clock: This module has been deprecated. Please use THREE.Timer instead."

setConsoleFunction((type, message, ...details) => {
  if (message !== CLOCK_NOTICE) console[type](message, ...details)
})
