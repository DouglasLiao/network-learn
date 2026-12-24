import { MAP_LABEL } from "@/constants/scene"

const { stem: SHORTEST, gap: GAP, margin: MARGIN } = MAP_LABEL

type Box = { left: number, right: number, top: number, bottom: number }

/** Label over the screen point (x, y) where its stem touches the device, in pixels. */
export type LabelRequest = { x: number, y: number, width: number, height: number }

/** Length of the stem, and how far the label goes sideways from it. */
export type LabelPlace = { stem: number, shift: number }

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value))

/** Moves a label into the free width, but never away from its stem: a device that leaves the screen takes it along. */
function shiftInto({ x, width }: LabelRequest, left: number, right: number) {
  const half = width / 2
  const inside = Math.max(left + MARGIN + half, Math.min(right - MARGIN - half, x))
  return clamp(inside - x, half)
}

/** Places labels above their devices. A stem grows until its label covers neither the packet nor a label below. */
export function placeLabels(requests: readonly LabelRequest[], packet: Box | null, left: number, right: number): LabelPlace[] {
  const taken: Box[] = packet ? [packet] : []
  const places: LabelPlace[] = requests.map(() => ({ stem: SHORTEST, shift: 0 }))
  const fromBelow = requests.map((_, i) => i).sort((a, b) => requests[b].y - requests[a].y)

  for (const i of fromBelow) {
    const request = requests[i]
    const shift = shiftInto(request, left, right)
    const sides = { left: request.x + shift - request.width / 2, right: request.x + shift + request.width / 2 }
    let bottom = request.y - SHORTEST
    // From the lowest up, so that one pass is enough.
    for (const box of taken.toSorted((a, b) => b.bottom - a.bottom)) {
      const beside = sides.right + GAP <= box.left || sides.left - GAP >= box.right
      const apart = bottom + GAP <= box.top || bottom - request.height - GAP >= box.bottom
      if (!beside && !apart) bottom = box.top - GAP
    }
    places[i] = { stem: request.y - bottom, shift }
    taken.push({ ...sides, top: bottom - request.height, bottom })
  }
  return places
}
