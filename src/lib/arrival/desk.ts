import { buildFrame, DEFECTS, inspect, type Defect, type Field, type LayerId } from "./frame"

export const LAYER_ORDER: readonly LayerId[] = ["eth", "ip", "tcp", "http"]

export type Verdict = {
  correct: boolean
  /** Problem that existed in the packet, or null when it was good. */
  fault: { layer: LayerId, field: Field } | null
}

export type DeskState = Readonly<{
  /** Number of the packet on the desk, starting at 1. */
  number: number
  defect: Defect
  frame: Uint8Array
  layers: ReturnType<typeof inspect>
  /** Layers already opened. The next one is under inspection. */
  opened: number
  /** Present once the packet has been dealt with. */
  verdict: Verdict | null
  /** Packets still to come. */
  queue: readonly Defect[]
  solved: readonly Defect[]
  /** Layers where a defect was found. */
  layersSolved: readonly LayerId[]
  streak: number
}>

type Progress = Pick<DeskState, "solved" | "layersSolved" | "streak">

function put(number: number, [defect, ...queue]: readonly Defect[], progress: Progress): DeskState {
  const frame = buildFrame(defect)
  return { ...progress, number, defect, frame, layers: inspect(frame), opened: 0, verdict: null, queue }
}

export const startDesk = () => put(1, DEFECTS, { solved: [], layersSolved: [], streak: 0 })

export const currentLayer = ({ opened }: DeskState): LayerId => LAYER_ORDER[Math.min(opened, LAYER_ORDER.length - 1)]

function finish(state: DeskState, correct: boolean): DeskState {
  const { defect, layers, solved, layersSolved, streak } = state
  const layer = LAYER_ORDER.find((id) => layers[id].some(({ ok }) => !ok))
  const field = layer && layers[layer].find(({ ok }) => !ok)
  const fault = layer && field ? { layer, field } : null
  if (!correct) return { ...state, verdict: { correct, fault }, streak: 0 }
  return {
    ...state,
    verdict: { correct, fault },
    streak: streak + 1,
    solved: solved.includes(defect) ? solved : [...solved, defect],
    layersSolved: fault && !layersSolved.includes(fault.layer) ? [...layersSolved, fault.layer] : layersSolved,
  }
}

/** The reader found nothing wrong in the current layer. */
export function accept(state: DeskState): DeskState {
  if (state.verdict) return state
  if (state.layers[currentLayer(state)].some(({ ok }) => !ok)) return finish(state, false)
  const next = { ...state, opened: state.opened + 1 }
  return next.opened === LAYER_ORDER.length ? finish(next, true) : next
}

/** The reader refuses the packet because of one field of the current layer. */
export function refuse(state: DeskState, fieldId: string): DeskState {
  if (state.verdict) return state
  const field = state.layers[currentLayer(state)].find(({ id }) => id === fieldId)
  return finish(state, field?.ok === false)
}

/** Brings the next packet. The ones that were missed come back later, and the round then repeats. */
export function next(state: DeskState): DeskState {
  const { number, defect, verdict, queue } = state
  if (!verdict) return state
  const rest = verdict.correct ? queue : [...queue, defect]
  return put(number + 1, rest.length > 0 ? rest : DEFECTS, state)
}
