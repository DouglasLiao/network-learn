import { readColor } from "@/lib/colors"

/**
 * Colors of the scenes, read once from the CSS. The scenes are only loaded in the browser, after
 * the style sheet, so the values are always there.
 */
export const PALETTE = {
  background: readColor("night"),
  outline: readColor("ink"),
  packet: readColor("packet"),
  threat: readColor("danger"),
  ignored: readColor("ink-muted"),

  segment: readColor("layer-transport"),
  ack: readColor("layer-network"),
  frame: readColor("layer-link"),
  signal: readColor("layer-physical"),
  lowSignal: readColor("layer-network"),
  legitimate: readColor("layer-network"),

  plate: readColor("scene-plate"),
  cable: readColor("scene-cable"),
  dark: readColor("scene-dark"),
  screen: readColor("scene-screen"),
  laptop: readColor("scene-laptop"),
  homeRouter: readColor("scene-home-router"),
  coreRouter: readColor("scene-core-router"),
  switch: readColor("scene-switch"),
  firewall: readColor("scene-firewall"),
  mortar: readColor("scene-mortar"),
  server: readColor("scene-server"),
  led: readColor("scene-led"),
  light: readColor("scene-light"),
  groundLight: readColor("scene-ground-light"),
}
