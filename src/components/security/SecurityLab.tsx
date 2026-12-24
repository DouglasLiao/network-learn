"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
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
import { describeDecision } from "./describe-decision"
import RuleList from "./RuleList"
import SpyView from "./SpyView"

const CipherStage = dynamic(() => import("@/scenes/lessons/CipherStage"), { ssr: false })
const SecurityStage = dynamic(() => import("@/scenes/lessons/SecurityStage"), { ssr: false })

export default function SecurityLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const [mode, setMode] = useState<SecurityMode>("firewall")
  const ciphers = mode === "ciphers"
  const courier = useCourier(ciphers)
  const { playing, togglePlaying } = usePlaying()
  const { perimeter, state, configure } = usePerimeter(playing && !ciphers)
  const { settings, lastDecision, attacksAllowed, wantedDenied, correctStreak } = state
  const { rules, stateful, webPort } = settings

  useEffect(() => {
    // By a rule about a port, and not by the default or by a rule that blocks everything.
    const by = lastDecision?.action === "deny" ? lastDecision.by : null
    if (by !== null && typeof by === "object" && by.port !== "any") completeMission("seguranca-porta")
  }, [lastDecision])

  const decision = describeDecision(state)
  const activeId = lastDecision && typeof lastDecision.by === "object" ? lastDecision.by.id : null

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        ciphers ? (
          <Panel label="O que Eva vê" className="p-4">
            <EveView courier={courier} />
          </Panel>
        ) : (
          <Panel label="Resultado" className="p-4">
            <dl className="mb-3 flex gap-6">
              <Figure label="Ataques que entraram" value={String(attacksAllowed)} />
              <Figure label="Legítimos barrados" value={String(wantedDenied)} />
              <Figure label={`Acertos, de ${FULL_ROUND}`} value={String(Math.min(correctStreak, FULL_ROUND))} />
            </dl>
            <SpyView encrypted={webPort === 443} />
          </Panel>
        )
      }
    >
      <LessonStage missions={missions} legend={ciphers ? CIPHER_LEGEND : SECURITY_LEGEND}>
        {(stage) =>
          ciphers ? (
            <CipherStage courier={courier.delivery} {...stage} />
          ) : (
            <SecurityStage perimeter={perimeter} {...stage} />
          )
        }
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-x-4 gap-y-2 p-3">
        <ModeSwitch label="Experimento" options={SECURITY_MODES} value={mode} onChange={setMode} />
        {ciphers ? (
          <CipherControls courier={courier} />
        ) : (
          <>
            <PlayButton playing={playing} onToggle={togglePlaying} />
            <button type="button" className="button" onClick={() => configure(INITIAL_SETTINGS)}>
              <RotateCcw aria-hidden="true" className="size-4" />
              Reiniciar
            </button>
            <div>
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
            </div>
          </>
        )}
        <SpeedSelect />
      </Panel>

      {ciphers ? (
        <Panel label="Mensagem">
          <CipherSteps courier={courier} />
        </Panel>
      ) : (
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
      )}
    </LabLayout>
  )
}
