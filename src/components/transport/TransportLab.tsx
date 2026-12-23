"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { Check, CloudOff, PackageX, Pause, Play, RotateCcw } from "lucide-react";

import SceneBoundary from "@/components/journey/SceneBoundary";
import { useReducedMotion } from "@/components/journey/useReducedMotion";
import Tabs, { type Tab } from "@/components/lesson/Tabs";
import type { Mission } from "@/content/lessons";
import { completeMission, useCompletedMissions } from "@/lib/progress";
import type { TcpEvent, TcpSnapshot } from "@/lib/tcp/simulation";

import { describeEvent, formatNumber } from "./events";
import { useTcpSimulation } from "./useTcpSimulation";
import WindowChart from "./WindowChart";
import WindowStrip from "./WindowStrip";

const TcpStage = dynamic(() => import("./TcpStage"), { ssr: false });

/** Space taken by the missions panel over the stage, margins included. */
const MISSIONS_WIDTH = 300;

const SPEEDS = [0.25, 0.5, 1, 2];

/** Dragging the 3D view would trap touch scrolling in the stacked mobile layout. */
const DESKTOP_QUERY = "(min-width: 64rem)";
const useIsDesktop = () =>
  useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(DESKTOP_QUERY);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => window.matchMedia(DESKTOP_QUERY).matches,
    () => true,
  );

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
  const isDesktop = useIsDesktop();
  const [playChoice, setPlayChoice] = useState<boolean | null>(null);
  const playing = playChoice ?? !reducedMotion;
  const [speed, setSpeed] = useState(1);
  const [lossPercent, setLossPercent] = useState(0);
  const { simulation, snapshot, configure, restart } = useTcpSimulation({ playing, speed });
  const completed = useCompletedMissions();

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
        <section aria-label="Simulação" className="relative h-[46svh] border-2 border-ink/25 lg:h-auto lg:min-h-52 lg:flex-1">
          <SceneBoundary>
            <TcpStage simulation={simulation} draggable={isDesktop} reservedRight={isDesktop ? MISSIONS_WIDTH : 0} />
          </SceneBoundary>

          <div className="pointer-events-none absolute top-3 right-3 w-72 border-2 border-ink/25 bg-panel p-3 max-lg:hidden">
            <Missions missions={missions} completed={completed} />
          </div>
          <ul className="pointer-events-none absolute bottom-3 left-3 space-y-0.5 text-xs">
            {[
              ["bg-[#ff8462]", "Segmento"],
              ["bg-packet", "Reenvio"],
              ["bg-[#45c4b5]", "ACK"],
              ["bg-[#ff4d5a]", "Perdido"],
            ].map(([color, label]) => (
              <li key={label} className="flex items-center gap-2">
                <span className={`size-2.5 ${color}`} aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </section>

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
          <Missions missions={missions} completed={completed} />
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

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="text-xs text-ink-soft">{label}</dt>
      <dd className="font-display text-3xl leading-none font-semibold">{value}</dd>
    </div>
  );
}

function Missions({ missions, completed }: { missions: readonly Mission[]; completed: ReadonlySet<string> }) {
  const done = missions.filter(({ id }) => completed.has(id)).length;
  const next = missions.find(({ id }) => !completed.has(id));
  return (
    <>
      <h2 className="font-display text-lg font-semibold">{`Missões: ${done} de ${missions.length}`}</h2>
      <ol className="mt-2 space-y-1.5 text-sm">
        {missions.map(({ id, goal, hint }) => {
          const isDone = completed.has(id);
          return (
            <li key={id} className="flex gap-2">
              <span
                className={`mt-0.5 flex size-4 shrink-0 items-center justify-center border-2 ${
                  isDone ? "border-done bg-done text-night" : "border-ink-muted"
                }`}
              >
                {isDone && <Check aria-hidden="true" className="size-3" strokeWidth={4} />}
              </span>
              <span>
                {goal}
                {isDone && <span className="sr-only"> (concluída)</span>}
                {id === next?.id && <span className="block text-xs text-ink-muted">{hint}</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </>
  );
}
