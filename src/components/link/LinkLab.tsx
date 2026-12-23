"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { RotateCcw, Send } from "lucide-react";

import { useReducedMotion } from "@/components/journey/useReducedMotion";
import Figure from "@/components/lesson/Figure";
import LabLayout, { Panel } from "@/components/lesson/LabLayout";
import LessonStage from "@/components/lesson/LessonStage";
import type { Tab } from "@/components/lesson/Tabs";
import { useAnimationLoop } from "@/components/lesson/useAnimationLoop";
import type { Mission } from "@/content/lessons";
import { corrupt } from "@/lib/link/crc";
import { BROADCAST, SwitchedLan, type LanEvent } from "@/lib/link/switched-lan";
import { completeMission } from "@/lib/progress";

import CrcPanel from "./CrcPanel";
import { addressOf, GENERATOR, HOSTS, NO_ERROR, portOf, SENT, type HostId } from "./lan";

const LinkStage = dynamic(() => import("./LinkStage"), { ssr: false });

const LEGEND = [
  { color: "#a996f5", label: "Quadro" },
  { color: "#ff4d5a", label: "Com erro" },
  { color: "#9fb0b8", label: "Ignorado" },
];

/** With reduced motion, frames arrive almost at once. */
const REDUCED_MOTION_SPEED = 20;

function describeEvent(event: LanEvent | null) {
  if (!event) return { name: "Tabela vazia", detail: "O switch ainda não sabe quem está em cada porta." };
  const { kind, source, destination } = event;
  if (kind === "rejected") {
    return { name: "Quadro descartado", detail: "O CRC acusou erro. O switch nem aproveitou o endereço de origem." };
  }
  if (kind === "forwarded") {
    const port = portOf(destination as HostId);
    return { name: "Saiu por uma só porta", detail: `A tabela diz que ${destination} está na porta ${port}.` };
  }
  return destination === BROADCAST
    ? { name: "Quadro para todos", detail: `Saiu por todas as portas, menos a de ${source}.` }
    : {
        name: "Destino desconhecido",
        detail: `${destination} não está na tabela. O quadro saiu por todas as portas, menos a de ${source}.`,
      };
}

export default function LinkLab({ missions, tabs }: { missions: readonly Mission[]; tabs: readonly Tab[] }) {
  const reducedMotion = useReducedMotion();
  const [lan] = useState(() => new SwitchedLan(HOSTS, GENERATOR));
  const [state, setState] = useState(lan.state);
  const [busy, setBusy] = useState(false);
  const [source, setSource] = useState<HostId>("A");
  const [destination, setDestination] = useState<HostId | typeof BROADCAST>("C");
  const [error, setError] = useState(NO_ERROR);

  const refresh = () => {
    setState(lan.state);
    setBusy(lan.frames.length > 0);
  };
  useAnimationLoop(true, (elapsed) => lan.advance(elapsed * (reducedMotion ? REDUCED_MOTION_SPEED : 1)), refresh);

  const { table, outcomes, lastEvent, forwarded, flooded, rejected, delivered, undetected } = state;
  useEffect(() => {
    if (forwarded > 0) completeMission("enlace-porta-unica");
    if (rejected > 0) completeMission("enlace-corrompido");
    if (undetected > 0) completeMission("enlace-despercebido");
  }, [forwarded, rejected, undetected]);

  const chooseSource = (next: HostId) => {
    // Choosing the destination as the source turns the conversation around.
    if (next === destination) setDestination(source);
    setSource(next);
  };

  const send = () => {
    // One frame at a time, so that the labels always speak of the same one.
    if (busy) return;
    lan.send({ source, destination, bits: corrupt(SENT, error), corrupted: error !== NO_ERROR });
    refresh();
  };

  const restartSwitch = () => {
    lan.forgetAddresses();
    refresh();
  };

  const event = describeEvent(lastEvent);

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Verificação de erros" className="p-4">
          <dl className="mb-3 flex gap-6">
            <Figure label="Entregues" value={String(delivered)} />
            <Figure label="Enviados a todas as portas" value={String(flooded)} />
            <Figure label="Descartados" value={String(rejected)} />
          </dl>
          <CrcPanel error={error} onChange={setError} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={LEGEND}>
        {(stage) => <LinkStage lan={lan} outcomes={outcomes} {...stage} />}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        <label className="control">
          De
          <select value={source} onChange={({ target }) => chooseSource(target.value as HostId)}>
            {HOSTS.map((id) => (
              <option key={id}>{id}</option>
            ))}
          </select>
        </label>
        <label className="control">
          Para
          <select value={destination} onChange={({ target }) => setDestination(target.value as typeof destination)}>
            {HOSTS.filter((id) => id !== source).map((id) => (
              <option key={id}>{id}</option>
            ))}
            <option value={BROADCAST}>Todos (broadcast)</option>
          </select>
        </label>
        <button type="button" className="button button-primary" aria-disabled={busy} onClick={send}>
          <Send aria-hidden="true" className="size-4" />
          Enviar quadro
        </button>
        <button type="button" className="button" onClick={restartSwitch}>
          <RotateCcw aria-hidden="true" className="size-4" />
          Reiniciar switch
        </button>
      </Panel>

      <Panel label="Tabela do switch">
        <div aria-live="polite" className="mb-3 flex flex-wrap items-baseline gap-x-3">
          <h2 className="font-display text-xl font-semibold">{event.name}</h2>
          <p className="text-sm text-ink-soft">{event.detail}</p>
        </div>
        <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {HOSTS.map((id) => (
            <li
              key={id}
              className={`border-2 px-2 py-1 text-sm ${id in table ? "border-packet" : "border-ink/25 text-ink-soft"}`}
            >
              {`Porta ${portOf(id)}`}
              <span className="block font-mono text-xs">{id in table ? addressOf(id) : "desconhecido"}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </LabLayout>
  );
}
