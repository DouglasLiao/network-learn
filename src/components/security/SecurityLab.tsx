"use client"

import { useEffect } from "react"
import dynamic from "next/dynamic"
import { Check, RotateCcw, TriangleAlert } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import PlayButton from "@/components/lesson/PlayButton"
import type { Tab } from "@/components/lesson/Tabs"
import { FULL_ROUND, INITIAL_SETTINGS, SECURITY_LEGEND } from "@/constants/security"
import type { Mission } from "@/content/lessons"
import { shadowOf } from "@/engines/security/policy"
import { usePerimeter } from "@/hooks/usePerimeter"
import { usePlaying } from "@/hooks/usePlaying"
import { completeMission } from "@/lib/progress"

import { describeDecision } from "./describe-decision"
import RuleList from "./RuleList"
import SpyView from "./SpyView"

const SecurityStage = dynamic(() => import("@/scenes/lessons/SecurityStage"), { ssr: false })

export default function SecurityLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const { playing, togglePlaying } = usePlaying()
  const { perimeter, state, configure } = usePerimeter(playing)
  const { settings, lastDecision, attacksAllowed, wantedDenied, correctStreak, privateLogin } = state
  const { rules, stateful, webPort } = settings

  useEffect(() => {
    if (correctStreak >= FULL_ROUND) completeMission("seguranca-politica")
    if (privateLogin) completeMission("seguranca-espiao")
    if (rules.some(({ action }, i) => (shadowOf(rules, i)?.action ?? action) !== action)) {
      completeMission("seguranca-ordem")
    }
  }, [correctStreak, privateLogin, rules])

  const decision = describeDecision(state)
  const activeId = lastDecision && typeof lastDecision.by === "object" ? lastDecision.by.id : null

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Resultado" className="p-4">
          <dl className="mb-3 flex gap-6">
            <Figure label="Ataques que entraram" value={String(attacksAllowed)} />
            <Figure label="Legítimos barrados" value={String(wantedDenied)} />
            <Figure label={`Acertos, de ${FULL_ROUND}`} value={String(Math.min(correctStreak, FULL_ROUND))} />
          </dl>
          <SpyView encrypted={webPort === 443} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={SECURITY_LEGEND}>
        {(stage) => <SecurityStage perimeter={perimeter} {...stage} />}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-center gap-x-4 gap-y-2 p-3">
        <PlayButton playing={playing} onToggle={togglePlaying} />
        <button type="button" className="button" onClick={() => configure(INITIAL_SETTINGS)}>
          <RotateCcw aria-hidden="true" className="size-4" />
          Reiniciar
        </button>
        <label className="flex min-h-6 cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            className="size-4 accent-packet"
            checked={webPort === 443}
            onChange={({ target }) => configure({ webPort: target.checked ? 443 : 80 })}
          />
          Site com HTTPS
        </label>
        <label className="flex min-h-6 cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            className="size-4 accent-packet"
            checked={stateful}
            onChange={({ target }) => configure({ stateful: target.checked })}
          />
          Firewall lembra conexões
        </label>
      </Panel>

      <Panel label="Regras do firewall">
        <p className="mb-2 flex min-h-6 flex-wrap items-center gap-x-2 text-sm">
          {decision ? (
            <>
              {decision.correct ? (
                <Check aria-hidden="true" className="size-4 text-done" />
              ) : (
                <TriangleAlert aria-hidden="true" className="size-4 text-danger-soft" />
              )}
              <strong>{decision.title}</strong>
              <span className="text-ink-soft">{decision.result}</span>
            </>
          ) : (
            <span className="text-ink-soft">Esperando o próximo pacote chegar ao firewall.</span>
          )}
        </p>
        <RuleList rules={rules} activeId={activeId} onChange={(next) => configure({ rules: next })} />
      </Panel>
    </LabLayout>
  )
}
