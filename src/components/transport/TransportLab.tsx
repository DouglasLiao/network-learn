"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { CloudOff, PackageX, Pause, Play, RotateCcw } from "lucide-react";

import { useReducedMotion } from "@/components/journey/useReducedMotion";
import Figure from "@/components/lesson/Figure";
import LessonStage from "@/components/lesson/LessonStage";
import Missions from "@/components/lesson/Missions";
import Tabs, { type Tab } from "@/components/lesson/Tabs";
import type { Mission } from "@/content/lessons";
import { completeMission } from "@/lib/progress";
import type { TcpEvent, TcpSnapshot } from "@/lib/tcp/simulation";

import { describeEvent, formatNumber } from "./events";
import { useTcpSimulation } from "./useTcpSimulation";
import WindowChart from "./WindowChart";
import WindowStrip from "./WindowStrip";

const TcpStage = dynamic(() => import("./TcpStage"), { ssr: false });

const SPEEDS = [0.25, 0.5, 1, 2];

const LEGEND = [
  { color: "#ff8462", label: "Segmento" },
  { color: "#ffb834", label: "Reenvio" },
  { color: "#45c4b5", label: "ACK" },
  { color: "#ff4d5a", label: "Perdido" },
];

const MISSION_CHECKS: Record<string, (event: TcpEvent) => boolean> = {
  "tcp-retransmissao-rapida": ({ kind }) => kind === "fast-retransmit",
  "tcp-timeout": ({ kind, outage }) => kind === "timeout" && outage,
  "tcp-janela-pequena": ({ kind, outage, inFlight }) => kind === "timeout" && !outage && inFlight <= 3,
};

function describePhase({ phase, base, cwnd, receiverWindow }: TcpSnapshot) {
  if (phase === "fast-recovery") {
    return { name: "Recuperação rápida", detail: `O segmento ${base} foi reenviado. Falta o ACK dele.` };
  }
  const limited = cwnd >= receiverWindow ? " Agora quem limita o envio é o destinatário." : "";
  return phase === "slow-start"
    ? { name: "Partida lenta", detail: `Cada ACK soma 1 à janela, que dobra a cada RTT.${limited}` }
    : { name: "Prevenção de congestionamento", detail: `A janela cresce cerca de 1 segmento por RTT.${limited}` };
}

export default function TransportLab({ missions, tabs }: { missions: readonly Mission[]; tabs: readonly Tab[] }) {
  const reducedMotion = useReducedMotion();
  const [playChoice, setPlayChoice] = useState<boolean | null>(null);
  const playing = playChoice ?? !reducedMotion;
  const [speed, setSpeed] = useState(1);
  const [lossPercent, setLossPercent] = useState(0);
  const { simulation, snapshot, configure, restart } = useTcpSimulation({ playing, speed });

  const { events } = snapshot;
  useEffect(() => {
    for (const [id, check] of Object.entries(MISSION_CHECKS)) {
      if (events.some(check)) completeMission(id);
    }
  }, [events]);

  const phase = describePhase(snapshot);
  const lastEvent = events.at(-1);

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] gap-3 p-3 lg:grid-cols-[minmax(0,1fr)_27rem]">
      <div className="flex min-h-0 flex-col gap-3">
        <LessonStage missions={missions} legend={LEGEND}>
          {(stage) => <TcpStage simulation={simulation} {...stage} />}
        </LessonStage>

        <section aria-label="Controles" className="flex flex-wrap items-end gap-x-3 gap-y-3 border-2 border-ink/25 bg-panel p-3">
          <div className="flex flex-wrap gap-1.5">
            <button type="button" className="button" onClick={() => setPlayChoice(!playing)}>
              {playing ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
              {playing ? "Pausar" : "Continuar"}
            </button>
            <button type="button" className="button button-primary" onClick={() => simulation.loseNextSegment()}>
              <PackageX aria-hidden="true" className="size-4" />
              Perder um segmento
            </button>
            <button type="button" className="button" onClick={() => simulation.loseEverythingInTransit()}>
              <CloudOff aria-hidden="true" className="size-4" />
              Derrubar a rede
            </button>
            <button type="button" className="button" onClick={restart}>
              <RotateCcw aria-hidden="true" className="size-4" />
              Reiniciar
            </button>
          </div>
          <label className="control">
            <span>
              Janela do destinatário: <strong>{snapshot.receiverWindow}</strong>
            </span>
            <input
              type="range"
              min={2}
              max={20}
              value={snapshot.receiverWindow}
              onChange={({ target }) => configure({ receiverWindow: target.valueAsNumber })}
            />
          </label>
          <label className="control">
            <span>
              Perda aleatória: <strong>{lossPercent}%</strong>
            </span>
            <input
              type="range"
              min={0}
              max={20}
              value={lossPercent}
              onChange={({ target }) => {
                setLossPercent(target.valueAsNumber);
                configure({ lossRate: target.valueAsNumber / 100 });
              }}
            />
          </label>
          <label className="control">
            Velocidade
            <select value={speed} onChange={({ target }) => setSpeed(Number(target.value))}>
              {SPEEDS.map((option) => (
                <option key={option} value={option}>
                  {option.toLocaleString("pt-BR")}×
                </option>
              ))}
            </select>
          </label>
        </section>

        <section aria-label="Estado da conexão" className="border-2 border-ink/25 bg-panel p-3">
          <div className="mb-3 flex flex-wrap items-baseline gap-x-3">
            <h2 className="font-display text-xl font-semibold">{phase.name}</h2>
            <p className="text-sm text-ink-soft">{phase.detail}</p>
          </div>
          <WindowStrip snapshot={snapshot} />
          <p className="sr-only" aria-live="polite">
            {lastEvent && describeEvent(lastEvent)}
          </p>
        </section>
      </div>

      <div className="flex min-h-0 flex-col gap-3">
        <section aria-label="Missões" className="border-2 border-ink/25 bg-panel p-4 lg:hidden">
          <Missions missions={missions} />
        </section>
        <section aria-label="Gráfico" className="border-2 border-ink/25 bg-panel p-4 lg:order-last">
          <dl className="mb-3 flex gap-6">
            <Figure label="Janela (cwnd)" value={formatNumber(snapshot.cwnd)} />
            <Figure label="Em trânsito" value={String(snapshot.inFlight)} />
            <Figure label="ACKs duplicados" value={String(snapshot.duplicateAcks)} />
          </dl>
          <WindowChart snapshot={snapshot} />
        </section>
        <section aria-label="Conteúdo da lição" className="flex min-h-0 flex-1 flex-col border-2 border-ink/25 bg-panel">
          <Tabs label="Conteúdo da lição" tabs={tabs} />
        </section>
      </div>
    </div>
  );
}
