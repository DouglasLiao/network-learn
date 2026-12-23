"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Check, Pause, Play, RotateCcw, TriangleAlert } from "lucide-react";

import { useReducedMotion } from "@/components/journey/useReducedMotion";
import Figure from "@/components/lesson/Figure";
import LabLayout, { Panel } from "@/components/lesson/LabLayout";
import LessonStage from "@/components/lesson/LessonStage";
import type { Tab } from "@/components/lesson/Tabs";
import { useAnimationLoop } from "@/components/lesson/useAnimationLoop";
import type { Mission } from "@/content/lessons";
import { FULL_ROUND, Perimeter, type Settings } from "@/lib/firewall/perimeter";
import { shadowOf } from "@/lib/firewall/policy";
import { completeMission } from "@/lib/progress";

import { describeDecision } from "./labels";
import RuleList from "./RuleList";
import SpyView from "./SpyView";

const SecurityStage = dynamic(() => import("./SecurityStage"), { ssr: false });

const INITIAL: Settings = {
  rules: [{ id: 1, action: "allow", source: "any", destination: "any", port: "any" }],
  stateful: false,
  webPort: 80,
};

const LEGEND = [
  { color: "#45c4b5", label: "Legítimo" },
  { color: "#ff4d5a", label: "Ataque" },
];

export default function SecurityLab({ missions, tabs }: { missions: readonly Mission[]; tabs: readonly Tab[] }) {
  const reducedMotion = useReducedMotion();
  const [playChoice, setPlayChoice] = useState<boolean | null>(null);
  const playing = playChoice ?? !reducedMotion;
  const [perimeter] = useState(() => new Perimeter(INITIAL));
  const [state, setState] = useState(perimeter.state);
  const { settings, lastDecision, attacksAllowed, wantedDenied, correctStreak, privateLogin } = state;
  const { rules, stateful, webPort } = settings;

  const refresh = () => setState(perimeter.state);
  useAnimationLoop(playing, (elapsed) => perimeter.advance(elapsed), refresh);

  const configure = (change: Partial<Settings>) => {
    perimeter.configure(change);
    refresh();
  };

  useEffect(() => {
    if (correctStreak >= FULL_ROUND) completeMission("seguranca-politica");
    if (privateLogin) completeMission("seguranca-espiao");
    if (rules.some(({ action }, i) => (shadowOf(rules, i)?.action ?? action) !== action)) {
      completeMission("seguranca-ordem");
    }
  }, [correctStreak, privateLogin, rules]);

  const decision = describeDecision(state);
  const activeId = lastDecision && typeof lastDecision.by === "object" ? lastDecision.by.id : null;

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
      <LessonStage missions={missions} legend={LEGEND}>
        {(stage) => <SecurityStage perimeter={perimeter} {...stage} />}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-center gap-x-4 gap-y-2 p-3">
        <button type="button" className="button" onClick={() => setPlayChoice(!playing)}>
          {playing ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
          {playing ? "Pausar" : "Continuar"}
        </button>
        <button type="button" className="button" onClick={() => configure(INITIAL)}>
          <RotateCcw aria-hidden="true" className="size-4" />
          Reiniciar
        </button>
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            className="size-4 accent-packet"
            checked={webPort === 443}
            onChange={({ target }) => configure({ webPort: target.checked ? 443 : 80 })}
          />
          Site com HTTPS
        </label>
        <label className="flex cursor-pointer items-center gap-2">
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
                <TriangleAlert aria-hidden="true" className="size-4 text-[#ff8088]" />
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
  );
}
