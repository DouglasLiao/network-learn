"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowRight, Cable, ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Unplug } from "lucide-react";

import { useReducedMotion } from "@/components/journey/useReducedMotion";
import Figure from "@/components/lesson/Figure";
import LessonStage from "@/components/lesson/LessonStage";
import Missions from "@/components/lesson/Missions";
import Tabs, { type Tab } from "@/components/lesson/Tabs";
import type { Mission } from "@/content/lessons";
import { completeMission } from "@/lib/progress";
import { nextHopsTo, routeBetween } from "@/lib/routing/dijkstra";

import DijkstraTable from "./DijkstraTable";
import { DESTINATION, HOST, INITIAL_LINKS, ROUTERS, SERVER, SOURCE } from "./network";
import { useRouting } from "./useRouting";

const RoutingStage = dynamic(() => import("./RoutingStage"), { ssr: false });

const LEGEND = [
  { color: "#ffb834", label: "Rota atual" },
  { color: "#7f98a8", label: "Enlace" },
  { color: "#ff4d5a", label: "Fora do ar" },
];

const MAX_COST = 15;

const INITIAL_ROUTE = routeBetween(nextHopsTo(ROUTERS, INITIAL_LINKS, DESTINATION), SOURCE, DESTINATION).join();

export default function RoutingLab({ missions, tabs }: { missions: readonly Mission[]; tabs: readonly Tab[] }) {
  const reducedMotion = useReducedMotion();
  const [playChoice, setPlayChoice] = useState<boolean | null>(null);
  const playing = playChoice ?? !reducedMotion;
  const { links, steps, nextHops, route, traffic, counts, updateLink, reset } = useRouting(playing);

  const [selectedId, setSelectedId] = useState("D-E");
  const selected = links.find(({ id }) => id === selectedId) ?? links[0];
  /** Step chosen by the reader, or null to follow the finished algorithm. */
  const [stepChoice, setStepChoice] = useState<number | null>(null);
  const stepIndex = Math.min(stepChoice ?? Infinity, steps.length - 1);
  /** Whether a link was cut while the route was using it. */
  const [cutOnRoute, setCutOnRoute] = useState(false);

  const linksDown = links.filter(({ up }) => !up).length;
  const cost = steps.at(-1)?.distance[DESTINATION] ?? Infinity;
  const reachable = route.length > 0;

  useEffect(() => {
    const deliveredOnNewRoute = counts.lastTrail.join() === [HOST, ...route, SERVER].join();
    if (linksDown === 0 && route.join() !== INITIAL_ROUTE) completeMission("rede-desvio");
    if (cutOnRoute && linksDown > 0 && reachable && deliveredOnNewRoute) completeMission("rede-falha");
    if (!reachable && linksDown === 2) completeMission("rede-isolar");
  }, [counts, cutOnRoute, linksDown, reachable, route]);

  const toggleSelected = () => {
    const { a, b, id, up } = selected;
    const used = route.some((router, i) => [a, b].includes(router) && [a, b].includes(route[i + 1]));
    if (up && used) setCutOnRoute(true);
    updateLink(id, { up: !up });
  };

  const restart = () => {
    reset();
    setCutOnRoute(false);
    setStepChoice(null);
  };

  const summary = reachable
    ? `Rota: ${route.join(" → ")}, custo ${cost}`
    : "Sem rota: o roteador A descarta os pacotes";

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] gap-3 p-3 lg:grid-cols-[minmax(0,1fr)_27rem]">
      <div className="flex min-h-0 flex-col gap-3">
        <LessonStage missions={missions} legend={LEGEND}>
          {(stage) => (
            <RoutingStage
              traffic={traffic}
              links={links}
              route={route}
              step={steps[stepIndex]}
              selectedId={selected.id}
              onSelect={setSelectedId}
              {...stage}
            />
          )}
        </LessonStage>

        <section aria-label="Controles" className="flex flex-wrap items-end gap-3 border-2 border-ink/25 bg-panel p-3">
          <div className="flex flex-wrap gap-1.5">
            <button type="button" className="button" onClick={() => setPlayChoice(!playing)}>
              {playing ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
              {playing ? "Pausar" : "Continuar"}
            </button>
            <button type="button" className="button" onClick={restart}>
              <RotateCcw aria-hidden="true" className="size-4" />
              Reiniciar
            </button>
          </div>
          <label className="control">
            Enlace
            <select value={selected.id} onChange={({ target }) => setSelectedId(target.value)}>
              {links.map(({ id, a, b }) => (
                <option key={id} value={id}>{`${a}–${b}`}</option>
              ))}
            </select>
          </label>
          <label className="control">
            <span>
              Custo: <strong>{selected.cost}</strong>
            </span>
            <input
              type="range"
              min={1}
              max={MAX_COST}
              value={selected.cost}
              disabled={!selected.up}
              onChange={({ target }) => updateLink(selected.id, { cost: target.valueAsNumber })}
            />
          </label>
          <button type="button" className="button button-primary" onClick={toggleSelected}>
            {selected.up ? (
              <Unplug aria-hidden="true" className="size-4" />
            ) : (
              <Cable aria-hidden="true" className="size-4" />
            )}
            {`${selected.up ? "Derrubar" : "Religar"} ${selected.a}–${selected.b}`}
          </button>
        </section>

        <section aria-label="Tabelas de repasse" className="border-2 border-ink/25 bg-panel p-3">
          <div className="mb-3 flex flex-wrap items-baseline gap-x-3">
            <h2 className="font-display text-xl font-semibold">Quem repassa para quem</h2>
            <p className="text-sm text-ink-soft">Cada roteador guarda só o próximo salto até G.</p>
          </div>
          <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
            {ROUTERS.filter((id) => id !== DESTINATION).map((id) => (
              <li
                key={id}
                className={`flex items-center justify-center gap-1.5 border-2 py-1 font-mono text-sm ${
                  route.includes(id) ? "border-packet" : "border-ink/25 text-ink-soft"
                }`}
              >
                {id}
                <ArrowRight aria-hidden="true" className="size-3.5" />
                <span className="sr-only">repassa para</span>
                {nextHops[id] ?? "descarta"}
              </li>
            ))}
          </ul>
          <p className="sr-only" aria-live="polite">
            {summary}
          </p>
        </section>
      </div>

      <div className="flex min-h-0 flex-col gap-3">
        <section aria-label="Missões" className="border-2 border-ink/25 bg-panel p-4 lg:hidden">
          <Missions missions={missions} />
        </section>
        <section aria-label="Algoritmo de Dijkstra" className="border-2 border-ink/25 bg-panel p-4 lg:order-last">
          <dl className="mb-3 flex gap-6">
            <Figure label="Custo até G" value={reachable ? String(cost) : "∞"} />
            <Figure label="Entregues" value={String(counts.delivered)} />
            <Figure label="Perdidos" value={String(counts.lost)} />
          </dl>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">{`Dijkstra a partir de ${SOURCE}`}</h2>
            <div className="flex items-center gap-1 text-sm">
              <button
                type="button"
                aria-label="Passo anterior"
                className="step-button"
                disabled={stepIndex === 0}
                onClick={() => setStepChoice(stepIndex - 1)}
              >
                <ChevronLeft aria-hidden="true" className="size-4" />
              </button>
              <span className="tabular-nums">{`Passo ${stepIndex + 1} de ${steps.length}`}</span>
              <button
                type="button"
                aria-label="Próximo passo"
                className="step-button"
                disabled={stepIndex === steps.length - 1}
                onClick={() => setStepChoice(stepIndex + 1)}
              >
                <ChevronRight aria-hidden="true" className="size-4" />
              </button>
            </div>
          </div>
          <DijkstraTable steps={steps} current={stepIndex} onSelect={setStepChoice} />
          <p className="mt-2 text-xs text-ink-soft">
            Cada célula traz o menor custo conhecido e por qual vizinho ele chega. Os rótulos na cena acompanham o passo.
          </p>
        </section>
        <section aria-label="Conteúdo da lição" className="flex min-h-0 flex-1 flex-col border-2 border-ink/25 bg-panel">
          <Tabs label="Conteúdo da lição" tabs={tabs} />
        </section>
      </div>
    </div>
  );
}
