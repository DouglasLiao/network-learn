"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { Check, RotateCcw, TriangleAlert } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import PlayButton from "@/components/lesson/PlayButton"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import {
  CIPHER_LEGEND,
  FULL_ROUND,
  INITIAL_SETTINGS,
  SECURITY_LEGEND,
  SECURITY_MODES,
  type SecurityMode,
} from "@/constants/security"
import type { Mission } from "@/content/lessons"
import { useCourier } from "@/hooks/useCourier"
import { usePerimeter } from "@/hooks/usePerimeter"
import { usePlaying } from "@/hooks/usePlaying"
import { completeMission } from "@/lib/progress"

import { CipherControls, CipherSteps, EveView } from "./CipherPanels"
import RuleList from "./RuleList"
import SpyView from "./SpyView"

const CipherStage = dynamic(() => import("@/scenes/lessons/CipherStage"), { ssr: false })
const SecurityStage = dynamic(() => import("@/scenes/lessons/SecurityStage"), { ssr: false })

export default function SecurityLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("security.lab")
  const common = useTranslations("common.lesson")
  const [mode, setMode] = useState<SecurityMode>("firewall")
  const ciphers = mode === "ciphers"
  const courier = useCourier(ciphers, t("ciphers.firstMessage"))
  const { playing, togglePlaying } = usePlaying()
  const { perimeter, state, configure } = usePerimeter(playing && !ciphers)
  const { settings, lastDecision, attacksAllowed, wantedDenied, correctStreak } = state
  const { rules, stateful, webPort } = settings

  useEffect(() => {
    // By a rule about a port, and not by the default or by a rule that blocks everything.
    const by = lastDecision?.action === "deny" ? lastDecision.by : null
    if (by !== null && typeof by === "object" && by.port !== "any") completeMission("seguranca-porta")
  }, [lastDecision])

  const by = lastDecision?.by
  const rule = typeof by === "object" ? by : null
  const reason = rule ? t("decision.rule", { number: rules.indexOf(rule) + 1 }) : t(`decision.${by === "connection" ? by : "default"}`)
  const legend = (ciphers ? CIPHER_LEGEND : SECURITY_LEGEND).map(({ id, color }) => ({ color, label: t(`legend.${id}`) }))

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        ciphers ? (
          <Panel label={t("eveSees")} className="p-4">
            <EveView courier={courier} />
          </Panel>
        ) : (
          <Panel label={t("result")} className="p-4">
            <dl className="mb-3 flex gap-6">
              <Figure label={t("attacksIn")} value={String(attacksAllowed)} />
              <Figure label={t("wantedDenied")} value={String(wantedDenied)} />
              <Figure label={t("correct", { total: FULL_ROUND })} value={String(Math.min(correctStreak, FULL_ROUND))} />
            </dl>
            <SpyView encrypted={webPort === 443} />
          </Panel>
        )
      }
    >
      <LessonStage missions={missions} legend={legend}>
        {(stage) =>
          ciphers ? (
            <CipherStage courier={courier.delivery} {...stage} />
          ) : (
            <SecurityStage perimeter={perimeter} {...stage} />
          )
        }
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-x-4 gap-y-2 p-3">
        <ModeSwitch
          label={t("experiment")}
          options={SECURITY_MODES.map((id) => ({ id, label: t(`modes.${id}`) }))}
          value={mode}
          onChange={setMode}
        />
        {ciphers ? (
          <CipherControls courier={courier} />
        ) : (
          <>
            <PlayButton playing={playing} onToggle={togglePlaying} />
            <button type="button" className="button" onClick={() => configure(INITIAL_SETTINGS)}>
              <RotateCcw aria-hidden="true" className="size-4" />
              {common("restart")}
            </button>
            <div>
              <label className="flex min-h-6 cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  className="size-4 accent-packet"
                  checked={webPort === 443}
                  onChange={({ target }) => configure({ webPort: target.checked ? 443 : 80 })}
                />
                {t("https")}
              </label>
              <label className="flex min-h-6 cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  className="size-4 accent-packet"
                  checked={stateful}
                  onChange={({ target }) => configure({ stateful: target.checked })}
                />
                {t("stateful")}
              </label>
            </div>
          </>
        )}
        <SpeedSelect />
      </Panel>

      {ciphers ? (
        <Panel label={t("message")}>
          <CipherSteps courier={courier} />
        </Panel>
      ) : (
        <Panel label={t("firewallRules")}>
          <p className="mb-2 flex min-h-6 flex-wrap items-center gap-x-2 text-sm">
            {lastDecision ? (
              <>
                {lastDecision.correct ? (
                  <Check aria-hidden="true" className="size-4 text-done" />
                ) : (
                  <TriangleAlert aria-hidden="true" className="size-4 text-danger-soft" />
                )}
                <strong>
                  {t("decision.title", {
                    flow: t(`flows.${lastDecision.flow}`),
                    port: String(lastDecision.packet.destinationPort),
                  })}
                </strong>
                <span className="text-ink-soft">{t(`decision.${lastDecision.action}`, { reason })}</span>
              </>
            ) : (
              <span className="text-ink-soft">{t("waiting")}</span>
            )}
          </p>
          <RuleList rules={rules} activeId={rule?.id ?? null} onChange={(next) => configure({ rules: next })} />
        </Panel>
      )}
    </LabLayout>
  )
}
