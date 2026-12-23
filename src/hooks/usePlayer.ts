import { useState } from "react"

import { PLAYER_SPEED } from "@/constants/video"
import { Player, type Quality } from "@/engines/video/player"

import { useAnimationLoop } from "./useAnimationLoop"

const read = (player: Player) => ({
  phase: player.phase,
  network: player.network,
  quality: player.quality,
  time: player.time,
  position: player.position,
  stored: player.stored,
  measured: player.measured,
  stalls: player.stalls,
  discarded: player.discarded,
  abandoned: player.abandoned,
  onlyAuto: player.onlyAuto,
  recovered: player.recovered,
  watchedRate: player.watchedRate,
  canSkip: player.canSkip,
  parts: player.parts,
  history: [...player.history],
})

export type PlayerSnapshot = ReturnType<typeof read>

/** Watches a video in fast motion, while the reader changes the network and the quality. */
export function usePlayer() {
  const [player, setPlayer] = useState(() => new Player())
  const [snapshot, setSnapshot] = useState(() => read(player))
  const [running, setRunning] = useState(false)
  const refresh = () => {
    setSnapshot(read(player))
    if (player.phase === "ended") setRunning(false)
  }

  useAnimationLoop(running, (elapsed) => player.advance(elapsed * PLAYER_SPEED), refresh)

  const restart = (thenRun: boolean) => {
    const next = new Player()
    next.configure({ network: player.network, quality: player.quality })
    setPlayer(next)
    setSnapshot(read(next))
    setRunning(thenRun)
  }

  return {
    player,
    snapshot,
    running,
    toggle: () => (snapshot.phase === "ended" ? restart(true) : setRunning(!running)),
    restart: () => restart(false),
    setNetwork: (network: number) => {
      player.configure({ network })
      refresh()
    },
    setQuality: (quality: Quality) => {
      player.configure({ quality })
      refresh()
    },
    skip: () => {
      player.skip()
      refresh()
    },
  }
}
