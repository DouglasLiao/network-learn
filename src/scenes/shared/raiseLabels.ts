import { MathUtils } from "three"

import { LABEL_EASE } from "@/constants/scene"

import { placeLabels, type Area, type Box } from "./labels"

/** Label and the point of the screen where its stem touches the device, in pixels. */
export type RaisedLabel = { element: HTMLElement, x: number, y: number, clearance?: number }

/** Stems on their way to the length they need. */
const stems = new WeakMap<HTMLElement, number>()

/** The part of a label with the text, or nothing for the elements of a stage that are not labels. */
export const plateOf = (element: HTMLElement) => element.querySelector<HTMLElement>(".node-label-plate")

/** Puts each label on a stem over its device. `seconds` since the last call make the stems grow smoothly. */
export function raiseLabels(labels: readonly RaisedLabel[], area: Area, seconds: number, obstacle: Box | null = null) {
  // Sizes are read before anything is written, so that the browser lays the page out once.
  const shown = labels.flatMap(({ element, ...point }) => {
    const plate = plateOf(element)
    if (!plate) return []
    return [{ element, plate, request: { ...point, width: plate.offsetWidth, height: plate.offsetHeight } }]
  })
  const places = placeLabels(shown.map(({ request }) => request), obstacle, area)

  shown.forEach(({ element, plate, request: { x, y } }, i) => {
    const { stem: goal, shift } = places[i]
    const stem = MathUtils.damp(stems.get(element) ?? goal, goal, LABEL_EASE, seconds)
    stems.set(element, stem)
    element.style.transform = `translate(${x}px, ${y}px)`
    element.style.setProperty("--stem", `${stem}`)
    plate.style.transform = `translate(calc(-50% + ${shift}px), calc(-100% - ${stem}px))`
  })
}

/** Centers a label on a point, without a stem: it names a place on the ground, not a device. */
export function centerLabel(element: HTMLElement, x: number, y: number) {
  const plate = plateOf(element)
  element.style.transform = `translate(${x}px, ${y}px)${plate ? "" : " translate(-50%, -50%)"}`
  if (!plate) return
  element.style.setProperty("--stem", "0")
  plate.style.transform = "translate(-50%, -50%)"
}
