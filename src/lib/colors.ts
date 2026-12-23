import type { ColorToken } from "@/constants/colors"

/** For styles in the DOM. */
export const cssColor = (token: ColorToken) => `var(--color-${token})`

/** Value of a color, for WebGL, which cannot read CSS variables. Only works in the browser. */
export const readColor = (token: ColorToken) =>
  getComputedStyle(document.documentElement).getPropertyValue(`--color-${token}`).trim()
