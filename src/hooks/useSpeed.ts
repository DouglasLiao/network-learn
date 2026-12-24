import { createContext, use } from "react"

/** How fast the simulations of a lesson run. Outside a lesson, always in their own time. */
export const SpeedContext = createContext<{ speed: number, setSpeed: (speed: number) => void }>({
  speed: 1,
  setSpeed: () => {},
})

export const useSpeed = () => use(SpeedContext)
