import type { ComponentType } from "react"
import { Edges } from "@react-three/drei"

import { DEVICE_TOP, OUTLINE_WIDTH } from "@/constants/scene"

import Block from "./Block"
import { PALETTE } from "./palette"
import type { DeviceKind } from "./types"

/** `color` paints the body of the devices that belong to the network, not to a person. */
type DeviceProps = { color?: string }

const range = (count: number) => Array.from({ length: count }, (_, i) => i)

function Laptop() {
  return (
    <group>
      <Block size={[2.8, 0.18, 1.9]} position={[0, 0.09, 0.2]} color={PALETTE.laptop} />
      <Block size={[2.3, 0.03, 0.8]} position={[0, 0.2, 0]} color={PALETTE.dark} outlined={false} />
      <Block size={[0.8, 0.03, 0.45]} position={[0, 0.2, 0.8]} color={PALETTE.dark} outlined={false} />
      <group position={[0, 0.18, -0.75]} rotation={[-0.22, 0, 0]}>
        <Block size={[2.8, 1.8, 0.12]} position={[0, 0.9, 0]} color={PALETTE.laptop} />
        <Block size={[2.5, 1.5, 0.02]} position={[0, 0.92, 0.07]} color={PALETTE.dark} outlined={false} />
        <Block size={[2.2, 0.18, 0.02]} position={[0, 1.45, 0.09]} color={PALETTE.screen} outlined={false} glowing />
        {[1.7, 1.2, 1.9, 0.9].map((width, i) => (
          <Block
            key={i}
            size={[width, 0.09, 0.02]}
            position={[width / 2 - 1.1, 1.12 - i * 0.22, 0.09]}
            color={PALETTE.cable}
            outlined={false}
            glowing
          />
        ))}
      </group>
    </group>
  )
}

function HomeRouter({ color = PALETTE.homeRouter }: DeviceProps) {
  return (
    <group>
      <Block size={[2.2, 0.5, 1.4]} position={[0, 0.25, 0]} color={color} />
      {[-0.8, 0.8].map((x) => (
        <Block key={x} size={[0.14, 1.3, 0.14]} position={[x, 1.1, -0.55]} color={PALETTE.dark} />
      ))}
      {range(4).map((i) => (
        <Block
          key={i}
          size={[0.14, 0.1, 0.02]}
          position={[-0.75 + i * 0.32, 0.26, 0.71]}
          color={PALETTE.led}
          outlined={false}
          glowing
        />
      ))}
    </group>
  )
}

/** Follows the conventional router symbol: a disc with four arrows. */
function CoreRouter({ color = PALETTE.coreRouter }: DeviceProps) {
  return (
    <group>
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.15, 1.15, 0.8, 48]} />
        <meshLambertMaterial color={color} />
        <Edges color={PALETTE.outline} lineWidth={OUTLINE_WIDTH} />
      </mesh>
      {range(4).map((i) => (
        <group key={i} position={[0, 0.82, 0]} rotation={[0, (i * Math.PI) / 2, 0]}>
          <Block size={[0.45, 0.03, 0.13]} position={[0.42, 0, 0]} color={PALETTE.outline} outlined={false} />
          <mesh position={[0.76, 0, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[1, 1, 0.06]}>
            <coneGeometry args={[0.2, 0.28, 3]} />
            <meshBasicMaterial color={PALETTE.outline} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Switch({ color = PALETTE.switch }: DeviceProps) {
  return (
    <group>
      <Block size={[3.4, 0.8, 1.6]} position={[0, 0.4, 0]} color={color} />
      {range(16).map((i) => {
        const x = -1.35 + (i % 8) * 0.34
        const y = i < 8 ? 0.55 : 0.25
        return (
          <group key={i} position={[x, y, 0.81]}>
            <Block size={[0.24, 0.17, 0.02]} color={PALETTE.dark} outlined={false} />
            {i % 3 !== 1 && (
              <Block
                size={[0.06, 0.04, 0.02]}
                position={[0.07, 0.11, 0]}
                color={PALETTE.led}
                outlined={false}
                glowing
              />
            )}
          </group>
        )
      })}
    </group>
  )
}

function BrickColumn({ z }: { z: number }) {
  return (
    <group position={[0, 0, z]}>
      <Block size={[0.7, 2.2, 1.3]} position={[0, 1.1, 0]} color={PALETTE.mortar} />
      {range(5).flatMap((row) =>
        (row % 2 ? [-0.45, 0, 0.45] : [-0.32, 0.32]).map((offset) => (
          <Block
            key={`${row}:${offset}`}
            size={[0.76, 0.34, row % 2 && offset ? 0.34 : row % 2 ? 0.48 : 0.58]}
            position={[0, 0.24 + row * 0.43, offset]}
            color={PALETTE.firewall}
            outlined={false}
          />
        )),
      )}
    </group>
  )
}

/** A wall with a gate, so allowed packets visibly go through it. */
function Firewall() {
  return (
    <group>
      <BrickColumn z={-1.5} />
      <BrickColumn z={1.5} />
      <Block size={[0.9, 0.6, 4.5]} position={[0, 2.5, 0]} color={PALETTE.firewall} />
    </group>
  )
}

function Server() {
  return (
    <group>
      <Block size={[2, 4.2, 2]} position={[0, 2.1, 0]} color={PALETTE.server} />
      {range(6).map((i) => (
        <group key={i} position={[0, 0.5 + i * 0.63, 1.01]}>
          <Block size={[1.7, 0.46, 0.04]} color={PALETTE.dark} outlined={false} />
          <Block size={[0.8, 0.06, 0.02]} position={[0.3, 0, 0.03]} color={PALETTE.cable} outlined={false} glowing />
          <Block size={[0.1, 0.1, 0.02]} position={[-0.65, 0, 0.03]} color={PALETTE.led} outlined={false} glowing />
          <Block size={[0.1, 0.1, 0.02]} position={[-0.45, 0, 0.03]} color={PALETTE.packet} outlined={false} glowing />
        </group>
      ))}
    </group>
  )
}

/** Leaning on its back, with a bar of light like the one of the laptop. */
function Phone() {
  return (
    <group rotation={[-0.3, 0, 0]}>
      <Block size={[1.2, 2.3, 0.16]} position={[0, 1.2, 0]} color={PALETTE.laptop} />
      <Block size={[1, 1.9, 0.02]} position={[0, 1.25, 0.09]} color={PALETTE.dark} outlined={false} />
      <Block size={[0.8, 0.18, 0.02]} position={[0, 1.95, 0.11]} color={PALETTE.screen} outlined={false} glowing />
    </group>
  )
}

function Television() {
  return (
    <group>
      <Block size={[1.4, 0.12, 0.8]} position={[0, 0.06, 0]} color={PALETTE.dark} />
      <Block size={[0.2, 0.5, 0.2]} position={[0, 0.35, 0]} color={PALETTE.dark} outlined={false} />
      <Block size={[3.4, 2, 0.16]} position={[0, 1.6, 0]} color={PALETTE.laptop} />
      <Block size={[3.15, 1.75, 0.02]} position={[0, 1.6, 0.09]} color={PALETTE.dark} outlined={false} />
      <Block size={[1.6, 0.18, 0.02]} position={[-0.6, 2.2, 0.11]} color={PALETTE.screen} outlined={false} glowing />
    </group>
  )
}

/** A post office: a door for the letters that come and go, and an envelope as the sign. */
function MailServer({ color = PALETTE.server }: DeviceProps) {
  return (
    <group>
      <Block size={[2.8, 2, 2.2]} position={[0, 1, 0]} color={color} />
      <mesh position={[0, 2.55, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.25, 1, 1]} castShadow>
        <coneGeometry args={[1.95, 1.1, 4]} />
        <meshLambertMaterial color={PALETTE.firewall} />
        <Edges color={PALETTE.outline} lineWidth={OUTLINE_WIDTH} />
      </mesh>
      <Block size={[0.7, 1.1, 0.04]} position={[0.75, 0.55, 1.11]} color={PALETTE.dark} outlined={false} />
      <Block size={[1.2, 0.8, 0.05]} position={[-0.5, 1.15, 1.12]} color={PALETTE.outline} outlined={false} />
      {[-1, 1].map((side) => (
        <Block
          key={side}
          size={[0.7, 0.06, 0.02]}
          position={[-0.5 + side * 0.29, 1.32, 1.16]}
          rotation={[0, 0, side * 0.6]}
          color={PALETTE.dark}
          outlined={false}
        />
      ))}
      {range(3).map((i) => (
        <Block
          key={i}
          size={[0.02, 0.12, 0.3]}
          position={[1.41, 0.5 + i * 0.5, 0]}
          color={PALETTE.led}
          outlined={false}
          glowing
        />
      ))}
    </group>
  )
}

/** Tells the labels where the top of the device is. */
const withTop = (kind: DeviceKind, Body: ComponentType<DeviceProps>) =>
  function Device(props: DeviceProps) {
    return (
      <group userData={{ deviceTop: DEVICE_TOP[kind] }}>
        <Body {...props} />
      </group>
    )
  }

export const DEVICES: Record<DeviceKind, ComponentType<DeviceProps>> = {
  laptop: withTop("laptop", Laptop),
  "home-router": withTop("home-router", HomeRouter),
  "core-router": withTop("core-router", CoreRouter),
  switch: withTop("switch", Switch),
  firewall: withTop("firewall", Firewall),
  server: withTop("server", Server),
  phone: withTop("phone", Phone),
  tv: withTop("tv", Television),
  "mail-server": withTop("mail-server", MailServer),
}
