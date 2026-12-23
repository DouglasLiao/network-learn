"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Pause, Play, Send, Unplug, Waypoints } from "lucide-react";

import { useReducedMotion } from "@/components/journey/useReducedMotion";
import Figure from "@/components/lesson/Figure";
import LabLayout, { Panel } from "@/components/lesson/LabLayout";
import LessonStage from "@/components/lesson/LessonStage";
import type { Tab } from "@/components/lesson/Tabs";
import { useAnimationLoop } from "@/components/lesson/useAnimationLoop";
import type { Mission } from "@/content/lessons";
import { completeMission } from "@/lib/progress";
import { bitRate, capacity, signalToNoise, toDecibels, type LineConfig } from "@/lib/signal/channel";
import { RepeatingLine } from "@/lib/signal/line";
import type { LineCode } from "@/lib/signal/line-codes";

import Oscilloscope from "./Oscilloscope";
import RateLimit from "./RateLimit";

const SignalStage = dynamic(() => import("./SignalStage"), { ssr: false });

/** "Go" in ASCII. */
const BITS = "0100011101101111";
const INITIAL: LineConfig = { code: "nrz", distance: 50, noise: 0.1, repeater: false };
const MAX_DISTANCE = 200;

const LEGEND = [
  { color: "#ecd66a", label: "Tensão alta" },
  { color: "#45c4b5", label: "Tensão baixa" },
];

const CODES: Record<LineCode, { name: string; detail: string }> = {
  nrz: { name: "Dois níveis (NRZ)", detail: "1 é tensão alta e 0 é tensão baixa." },
  manchester: { name: "Manchester", detail: "Todo bit tem uma mudança no meio: subir é 1, descer é 0." },
  pam4: { name: "Quatro níveis (PAM-4)", detail: "Cada nível de tensão vale dois bits de uma vez." },
};

/** Transmissions in a row that count as a reliable line. */
const RELIABLE = 3;

export default function SignalLab({ missions, tabs }: { missions: readonly Mission[]; tabs: readonly Tab[] }) {
  const reducedMotion = useReducedMotion();
  const [playChoice, setPlayChoice] = useState<boolean | null>(null);
  const playing = playChoice ?? !reducedMotion;
  const [line] = useState(() => new RepeatingLine(BITS, INITIAL));
  const [state, setState] = useState(line.state);
  const { config, transmission, bitsSent, bitErrors, cleanStreak } = state;

  const refresh = () => setState(line.state);
  useAnimationLoop(playing, (elapsed) => line.advance(elapsed), refresh);

  useEffect(() => {
    const { code, distance, noise } = config;
    if (bitErrors > 0 && bitRate(config) > capacity(config)) completeMission("fisica-limite");
    if (cleanStreak < RELIABLE) return;
    if (code === "pam4") completeMission("fisica-niveis");
    if (distance === MAX_DISTANCE && noise >= INITIAL.noise) completeMission("fisica-distancia");
  }, [config, bitErrors, cleanStreak]);

  const configure = (change: Partial<LineConfig>) => {
    line.configure(change);
    refresh();
  };

  const sendAgain = () => {
    line.finish();
    refresh();
  };

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Qualidade da linha" className="p-4">
          <dl className="mb-3 flex gap-6">
            <Figure label="Sinal/ruído, em dB" value={Math.round(toDecibels(signalToNoise(config))).toString()} />
            <Figure label="Bits enviados" value={bitsSent.toLocaleString("pt-BR")} />
            <Figure label="Bits errados" value={bitErrors.toLocaleString("pt-BR")} />
          </dl>
          <RateLimit config={config} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={LEGEND}>
        {(stage) => <SignalStage line={line} {...stage} />}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        <label className="control">
          Código
          <select value={config.code} onChange={({ target }) => configure({ code: target.value as LineCode })}>
            {Object.entries(CODES).map(([code, { name }]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="control">
          <span>
            Distância: <strong>{config.distance} m</strong>
          </span>
          <input
            type="range"
            min={10}
            max={MAX_DISTANCE}
            step={10}
            value={config.distance}
            onChange={({ target }) => configure({ distance: target.valueAsNumber })}
          />
        </label>
        <label className="control">
          <span>
            Ruído: <strong>{config.noise.toLocaleString("pt-BR", { minimumFractionDigits: 2 })} V</strong>
          </span>
          {/* In hundredths, so that the steps are exact. */}
          <input
            type="range"
            min={2}
            max={30}
            step={2}
            value={Math.round(config.noise * 100)}
            onChange={({ target }) => configure({ noise: target.valueAsNumber / 100 })}
          />
        </label>
        <button
          type="button"
          className="button button-primary"
          onClick={() => configure({ repeater: !config.repeater })}
        >
          {config.repeater ? (
            <Unplug aria-hidden="true" className="size-4" />
          ) : (
            <Waypoints aria-hidden="true" className="size-4" />
          )}
          {config.repeater ? "Tirar repetidor" : "Pôr repetidor"}
        </button>
        <button type="button" className="button" onClick={() => setPlayChoice(!playing)}>
          {playing ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
          {playing ? "Pausar" : "Continuar"}
        </button>
        {!playing && (
          <button type="button" className="button" onClick={sendAgain}>
            <Send aria-hidden="true" className="size-4" />
            Enviar
          </button>
        )}
      </Panel>

      <Panel label="Osciloscópio">
        <p className="mb-2 text-sm text-ink-soft">
          {CODES[config.code].detail} Os traços embaixo do sinal recebido marcam onde o destinatário mede a tensão.
        </p>
        <Oscilloscope bits={BITS} config={config} transmission={transmission} />
        <p className="sr-only">{`Nesta transmissão, ${transmission.errors.length} de ${BITS.length} bits chegaram errados.`}</p>
      </Panel>
    </LabLayout>
  );
}
