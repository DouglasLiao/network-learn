"use client"

import { useRef, type RefObject } from "react"
import { Edges } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"
import { MathUtils, type Group } from "three"

import { HEADER_SHELL_SIZE, HIDDEN_SCALE } from "@/constants/scene"
import { HEADERS, type HeaderId, type Stop } from "@/content/lessons"
import { readColor } from "@/lib/colors"
import Block from "@/scenes/shared/Block"
import Envelope from "@/scenes/shared/Envelope"
import { FACING_CAMERA } from "@/scenes/shared/isometric"
import { PALETTE } from "@/scenes/shared/palette"

import type { Core } from "./maps/types"
import { arrivalAt, packetAt } from "./timeline"
import { shotAt } from "./world"

/** Heights of the bars that stand for a piece of sound. */
const SOUND_BARS = [0.24, 0.5, 0.36, 0.56, 0.2]

/** Heart of the packet, which tells the journeys apart. */
function PacketCore({ kind }: { kind: Core }) {
  if (kind === "envelope") {
    return (
      <group rotation={FACING_CAMERA}>
        <Envelope color={PALETTE.packet} />
      </group>
    )
  }
  if (kind === "bars") {
    return (
      <group rotation={FACING_CAMERA}>
        {SOUND_BARS.map((height, i) => (
          <Block key={i} size={[0.08, height, 0.08]} position={[(i - 2) * 0.13, 0, 0]} color={PALETTE.packet} outlined={false} glowing />
        ))}
      </group>
    )
  }
  if (kind === "nested") {
    return (
      <group>
        <Block size={[0.3, 0.3, 0.3]} color={PALETTE.packet} glowing />
        <mesh>
          <boxGeometry args={[0.56, 0.56, 0.56]} />
          <meshBasicMaterial color={PALETTE.packet} transparent opacity={0.25} depthWrite={false} />
          <Edges color={PALETTE.packet} lineWidth={2} />
        </mesh>
      </group>
    )
  }
  if (kind === "screen") {
    return (
      <group rotation={FACING_CAMERA}>
        <Block size={[0.66, 0.42, 0.08]} color={PALETTE.packet} glowing />
        <mesh position={[-0.02, 0, 0.06]} rotation={[0, 0, -Math.PI / 2]} scale={[1, 1, 0.1]}>
          <coneGeometry args={[0.13, 0.2, 3]} />
          <meshBasicMaterial color={PALETTE.dark} />
        </mesh>
      </group>
    )
  }
  return (
    <mesh castShadow>
      {kind === "cube" && <boxGeometry args={[0.5, 0.5, 0.5]} />}
      {kind === "ball" && <icosahedronGeometry args={[0.34, 1]} />}
      {kind === "crystal" && <octahedronGeometry args={[0.38]} />}
      <meshBasicMaterial color={PALETTE.packet} />
      <Edges color={PALETTE.dark} lineWidth={1.5} />
    </mesh>
  )
}

/** `packetRef` lets the labels know where the packet is. */
type PacketProps = { stop: Stop, core: Core, animated: boolean, packetRef: RefObject<Group | null> }

/**
 * Application data at the core, with one translucent shell per protocol header. The trip starts over at every stop,
 * so it looks the same no matter how the reader got there.
 */
export default function Packet({ stop: { id: stop, headers }, core, animated, packetRef }: PacketProps) {
  const tripRef = useRef({ stop, seconds: 0 })
  const shellRefs = useRef<Partial<Record<HeaderId, Group | null>>>({})

  useFrame(({ clock }, delta) => {
    const packet = packetRef.current
    if (!packet) return

    const trip = tripRef.current
    if (trip.stop !== stop) Object.assign(trip, { stop, seconds: 0 })
    else if (animated) trip.seconds += delta

    let size = packetAt(stop, trip.seconds, packet.position)
    // Still, it must be in sight: caught between two trips, it waits at the end of the path.
    if (!animated && size < 1) {
      trip.seconds = arrivalAt(stop)
      size = packetAt(stop, trip.seconds, packet.position)
    }
    packet.position.y += Math.sin(clock.elapsedTime * 2) * 0.06

    // On the wire the packet is no longer an object: the signal effect takes over.
    const { effects, packetSize = 1 } = shotAt(stop)
    const onTheWire = effects?.some(({ kind }) => kind === "signal")
    packet.scale.setScalar(onTheWire ? HIDDEN_SCALE : Math.max(HIDDEN_SCALE, size * packetSize))

    const settle = (from: number, to: number) => MathUtils.damp(from, to, 7, animated ? delta : Infinity)
    for (const { id } of HEADERS) {
      const shell = shellRefs.current[id]
      shell?.scale.setScalar(settle(shell.scale.x, headers.includes(id) ? 1 : HIDDEN_SCALE))
    }
  })

  return (
    <group ref={packetRef}>
      <PacketCore kind={core} />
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
