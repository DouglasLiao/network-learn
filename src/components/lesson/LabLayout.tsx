"use client"

import type { ReactNode } from "react"
import { useTranslations } from "next-intl"

import type { Mission } from "@/content/lessons"
import { useHydrated } from "@/hooks/useHydrated"

import Missions from "./Missions"
import Tabs, { type Tab } from "./Tabs"

/** Bordered box of a lab. */
export function Panel({ label, className = "p-3", children }: { label: string, className?: string, children: ReactNode }) {
  return (
    <section aria-label={label} className={`border-2 border-ink/25 bg-panel ${className}`}>
      {children}
    </section>
  )
}

type LabLayoutProps = {
  missions: readonly Mission[]
  tabs: readonly Tab[]
  /** Details of the simulation, under the lesson text on wide screens and above it on small ones. */
  details: ReactNode
  /** Stage, controls and state, from top to bottom. */
  children: ReactNode
}

/** Screen shared by every lab: the simulation on the left, reading material on the right. */
export default function LabLayout({ missions, tabs, details, children }: LabLayoutProps) {
  const t = useTranslations("common.lesson")
  // On a slow connection, a control changed before hydration would show one value and simulate another.
  const waiting = !useHydrated()

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] gap-3 p-3 lg:grid-cols-[minmax(0,1fr)_27rem]">
      <div inert={waiting} className="flex min-h-0 flex-col gap-3">
        {children}
      </div>
      <div className="flex min-h-0 flex-col gap-3">
        <Panel label={t("missions")} className="p-4 lg:hidden">
          <Missions missions={missions} />
        </Panel>
        <div inert={waiting} className="lg:order-last">
          {details}
        </div>
        <Panel label={t("content")} className="flex min-h-0 flex-1 flex-col">
          <Tabs label={t("content")} tabs={tabs} />
        </Panel>
      </div>
    </div>
  )
}
