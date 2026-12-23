"use client"

import { useRef } from "react"
import { Edges } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"
import { MathUtils, type Group } from "three"

import { HEADER_SHELL_SIZE, HIDDEN_SCALE } from "@/constants/scene"
import { HEADERS, STOPS, type HeaderId } from "@/content/lessons"
import { readColor } from "@/lib/colors"
import { PALETTE } from "@/scenes/shared/palette"

import { arrivalAt, packetAt, shotAt } from "./timeline"

/**
 * Application data at the core, with one translucent shell per protocol header. The trip starts over at every stop,
 * so it looks the same no matter how the reader got there.
 */
export default function Packet({ stop, still }: { stop: number, still: boolean }) {
  const packetRef = useRef<Group>(null)
  const tripRef = useRef({ stop, seconds: 0 })
  const shellRefs = useRef<Partial<Record<HeaderId, Group | null>>>({})

  useFrame(({ clock }, delta) => {
    const packet = packetRef.current
    if (!packet) return

    const trip = tripRef.current
    if (trip.stop !== stop) Object.assign(trip, { stop, seconds: 0 })
    else trip.seconds += delta

    let size = 1
    if (still) arrivalAt(stop, packet.position)
    else {
      size = packetAt(stop, trip.seconds, packet.position)
      packet.position.y += Math.sin(clock.elapsedTime * 2) * 0.06
    }

    // On the wire the packet is no longer an object: the signal effect takes over.
    const { effect, packetSize = 1 } = shotAt(stop)
    packet.scale.setScalar(effect === "signal" ? HIDDEN_SCALE : Math.max(HIDDEN_SCALE, size * packetSize))

    const settle = (from: number, to: number) => (still ? to : MathUtils.damp(from, to, 7, delta))
    const { headers } = STOPS[stop]
    for (const { id } of HEADERS) {
      const shell = shellRefs.current[id]
      shell?.scale.setScalar(settle(shell.scale.x, headers.includes(id) ? 1 : HIDDEN_SCALE))
    }
  })

  return (
    <group ref={packetRef}>
      <mesh castShadow>
        <boxGeometry args={[0.5, 0.5, 0.5]} />
        <meshBasicMaterial color={PALETTE.packet} />
        <Edges color={PALETTE.dark} lineWidth={1.5} />
      </mesh>
      {HEADERS.map(({ id, color }) => (
        <group
          key={id}
          scale={HIDDEN_SCALE}
          ref={(shell) => {
            shellRefs.current[id] = shell
          }}
        >
          <mesh>
            <boxGeometry args={[HEADER_SHELL_SIZE[id], HEADER_SHELL_SIZE[id], HEADER_SHELL_SIZE[id]]} />
            <meshBasicMaterial color={readColor(color)} transparent opacity={0.16} depthWrite={false} />
            <Edges color={readColor(color)} lineWidth={2.5} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
