"use client"

import { useState, type ReactNode } from "react"

import { SpeedContext } from "@/hooks/useSpeed"

/** Keeps the speed chosen in a lesson. Every animation loop under it follows. */
export default function SpeedProvider({ children }: { children: ReactNode }) {
  const [speed, setSpeed] = useState(1)
  return <SpeedContext value={{ speed, setSpeed }}>{children}</SpeedContext>
}
