import { createContext, useContext } from "react"

type HiddenPanel = { hidden: boolean, setHidden: (hidden: boolean) => void }

/** Whether the reader hid the text of the stops. Kept with the scene, so it holds from stop to stop and between journeys. */
export const HiddenPanelContext = createContext<HiddenPanel>({ hidden: false, setHidden: () => {} })

export function useHiddenPanel() {
  return useContext(HiddenPanelContext)
}
