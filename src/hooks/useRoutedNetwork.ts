import { useState } from "react"

import { INITIAL_DESTINATION, INITIAL_SOURCE } from "@/constants/routing"
import { RoutedNetwork, type Ends } from "@/engines/routing/network"

import { useAnimationLoop } from "./useAnimationLoop"

type RoutedNetworkOptions = {
  playing: boolean
  /** Comes from the scene, which knows how far apart things are. */
  travelTimeFor: (ends: Ends) => (from: string, to: string) => number
}

/** One network at a time. Restarting brings back the links, but keeps the algorithm and the two ends. */
export function useRoutedNetwork({ playing, travelTimeFor }: RoutedNetworkOptions) {
  const [network, setNetwork] = useState(
    () =>
      new RoutedNetwork({
        source: INITIAL_SOURCE,
        destination: INITIAL_DESTINATION,
        algorithm: "link-state",
        travelTimeFor,
      }),
  )
  const [snapshot, setSnapshot] = useState(() => network.snapshot())

  useAnimationLoop(
    playing,
    (elapsed) => network.advance(elapsed),
    () => setSnapshot((current) => (current.version === network.version ? current : network.snapshot())),
  )

  /** Runs an action on the network and shows its effect at once, even while paused. */
  const act = (action: (current: RoutedNetwork) => void) => {
    action(network)
    setSnapshot(network.snapshot())
  }

  const restart = () => {
    const { source, destination, algorithm } = network
    const next = new RoutedNetwork({ source, destination, algorithm, travelTimeFor })
    setNetwork(next)
    setSnapshot(next.snapshot())
  }

  return { network, snapshot, act, restart }
}
