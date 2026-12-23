"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { ChevronLeft, ChevronRight, ChevronsRight, Clock, Globe, Pause, Play, RotateCcw } from "lucide-react";

import LabLayout, { Panel } from "@/components/lesson/LabLayout";
import LessonStage from "@/components/lesson/LessonStage";
import type { Tab } from "@/components/lesson/Tabs";
import type { Mission } from "@/content/lessons";
import { completeMission } from "@/lib/progress";
import { ADDRESS_TTL, type Path } from "@/lib/web/visit";

import MemoryList from "./MemoryList";
import { PHASES } from "./phases";
import { useBrowser } from "./useBrowser";
import VisitTimes from "./VisitTimes";

const ApplicationStage = dynamic(() => import("./ApplicationStage"), { ssr: false });

const HOSTS = ["www.example.com", "blog.example.com", "www.example.org"];
const PATHS: readonly Path[] = ["/", "/foto.jpg", "/antiga", "/sumiu"];

export default function ApplicationLab({ missions, tabs }: { missions: readonly Mission[]; tabs: readonly Tab[] }) {
  const browser = useBrowser();
  const { memory, now, visits, playback, messages, index, loading, playing } = browser;
  const [host, setHost] = useState(HOSTS[0]);
  const [path, setPath] = useState<Path>("/");

  useEffect(() => {
    const last = visits.at(-1);
    if (!last) return;
    if (!last.askedRoot) completeMission("aplicacao-atalho");
    if (last.renewed) completeMission("aplicacao-vencido");
    if (last.statuses.includes(304)) completeMission("aplicacao-copia");
  }, [visits]);

  const current = messages[index];
  const finished = messages.length > 0 && !current;
  const shown = current ?? messages.at(-1);
  const title = finished
    ? `Visita concluída com a resposta ${visits.at(-1)?.statuses.at(-1)}`
    : (current?.title ?? "Escolha um endereço e abra a página");

  const open = () => {
    // The memory only changes at the end of a visit, so another one cannot start before that.
    if (!loading) browser.open(host, path);
  };

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Tempo e memória" className="p-4">
          <VisitTimes visits={visits} />
          <MemoryList memory={memory} now={now} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={PHASES}>
        {(stage) => <ApplicationStage playback={playback} current={current} {...stage} />}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        <label className="control">
          Site
          <select value={host} onChange={({ target }) => setHost(target.value)}>
            {HOSTS.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <label className="control">
          Caminho
          <select value={path} onChange={({ target }) => setPath(target.value as Path)}>
            {PATHS.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <button type="button" className="button button-primary" aria-disabled={loading} onClick={open}>
          <Globe aria-hidden="true" className="size-4" />
          Abrir página
        </button>
        <button
          type="button"
          className="button"
          aria-disabled={loading}
          onClick={() => !loading && browser.wait(ADDRESS_TTL)}
        >
          <Clock aria-hidden="true" className="size-4" />
          Passar 5 min
        </button>
        <button type="button" className="button" onClick={browser.reset}>
          <RotateCcw aria-hidden="true" className="size-4" />
          Reiniciar
        </button>
      </Panel>

      <Panel label="Mensagem">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <h2 aria-live="polite" className="font-display text-xl font-semibold">
            {title}
          </h2>
          <div className="flex items-center gap-1 text-sm">
            <button
              type="button"
              className="step-button"
              aria-label={playing ? "Pausar" : "Continuar"}
              disabled={!current}
              onClick={() => browser.setPlaying(!playing)}
            >
              {playing ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
            </button>
            <button
              type="button"
              className="step-button"
              aria-label="Mensagem anterior"
              disabled={index === 0}
              onClick={() => browser.goTo(index - 1)}
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
            </button>
            <span className="min-w-14 text-center tabular-nums">
              {messages.length > 0 && `${Math.min(index + 1, messages.length)} de ${messages.length}`}
            </span>
            <button
              type="button"
              className="step-button"
              aria-label="Próxima mensagem"
              disabled={!current}
              onClick={() => browser.goTo(index + 1)}
            >
              <ChevronRight aria-hidden="true" className="size-4" />
            </button>
            <button
              type="button"
              className="step-button"
              aria-label="Ir para o fim"
              disabled={!current}
              onClick={() => browser.goTo(messages.length)}
            >
              <ChevronsRight aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>
        <pre
          tabIndex={0}
          aria-label="Conteúdo da mensagem"
          className="h-28 overflow-auto bg-night p-2 font-mono text-xs leading-4"
        >
          {shown?.content}
        </pre>
      </Panel>
    </LabLayout>
  );
}
