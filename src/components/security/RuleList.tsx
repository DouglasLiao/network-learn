"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";

import { shadowOf, type Action, type DestinationFilter, type Rule, type SourceFilter } from "@/lib/firewall/policy";

import { ACTIONS, describeRule, DESTINATIONS, PORTS, SOURCES } from "./labels";

const MAX_RULES = 8;

type Draft = Omit<Rule, "id">;

function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Record<T, string>;
  onChange: (value: T) => void;
}) {
  return (
    <label className="control">
      {label}
      <select value={value} onChange={({ target }) => onChange(target.value as T)}>
        {(Object.entries(options) as [T, string][]).map(([option, text]) => (
          <option key={option} value={option}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

type RuleListProps = {
  rules: readonly Rule[];
  /** Rule that decided the latest packet, if any. */
  activeId: number | null;
  onChange: (rules: readonly Rule[]) => void;
};

/** The firewall policy, in the order it is checked, and a form to extend it. */
export default function RuleList({ rules, activeId, onChange }: RuleListProps) {
  const [draft, setDraft] = useState<Draft>({ action: "allow", source: "any", destination: "server", port: 443 });
  const full = rules.length === MAX_RULES;

  const swapWithNext = (i: number) => onChange([...rules.slice(0, i), rules[i + 1], rules[i], ...rules.slice(i + 2)]);
  const add = () => {
    if (!full) onChange([...rules, { ...draft, id: Math.max(0, ...rules.map(({ id }) => id)) + 1 }]);
  };

  return (
    <div className="grid gap-x-5 gap-y-3 xl:grid-cols-[minmax(0,1fr)_auto]">
      <ol className="space-y-1 text-sm lg:h-36 lg:overflow-y-auto">
        {rules.map((rule, i) => {
          const shadow = shadowOf(rules, i);
          const name = `regra ${i + 1}`;
          return (
            <li
              key={rule.id}
              className={`flex items-center gap-2 border-2 pl-2 ${rule.id === activeId ? "border-packet" : "border-ink/25"}`}
            >
              <span className="font-semibold tabular-nums">{i + 1}</span>
              <span className="min-w-0 flex-1 py-0.5">
                {describeRule(rule)}
                {shadow && (
                  <span className="block text-xs text-packet">{`Nunca é usada: a regra ${rules.indexOf(shadow) + 1} decide antes`}</span>
                )}
              </span>
              <span className="flex shrink-0">
                <button
                  type="button"
                  className="step-button"
                  aria-label={`Subir ${name}`}
                  disabled={i === 0}
                  onClick={() => swapWithNext(i - 1)}
                >
                  <ArrowUp aria-hidden="true" className="size-4" />
                </button>
                <button
                  type="button"
                  className="step-button"
                  aria-label={`Descer ${name}`}
                  disabled={i === rules.length - 1}
                  onClick={() => swapWithNext(i)}
                >
                  <ArrowDown aria-hidden="true" className="size-4" />
                </button>
                <button
                  type="button"
                  className="step-button"
                  aria-label={`Apagar ${name}`}
                  onClick={() => onChange(rules.filter(({ id }) => id !== rule.id))}
                >
                  <X aria-hidden="true" className="size-4" />
                </button>
              </span>
            </li>
          );
        })}
        <li className="list-none px-2 text-ink-soft">O que nenhuma regra citar é bloqueado.</li>
      </ol>

      <div role="group" aria-label="Nova regra" className="grid grid-cols-2 content-start gap-2">
        <Choice
          label="Ação"
          value={draft.action}
          options={ACTIONS}
          onChange={(action: Action) => setDraft({ ...draft, action })}
        />
        <Choice
          label="De"
          value={draft.source}
          options={SOURCES}
          onChange={(source: SourceFilter) => setDraft({ ...draft, source })}
        />
        <Choice
          label="Para"
          value={draft.destination}
          options={DESTINATIONS}
          onChange={(destination: DestinationFilter) => setDraft({ ...draft, destination })}
        />
        <label className="control">
          Porta
          <select
            value={draft.port}
            onChange={({ target }) => setDraft({ ...draft, port: PORTS[target.selectedIndex].value })}
          >
            {PORTS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="button col-span-2" aria-disabled={full} onClick={add}>
          <Plus aria-hidden="true" className="size-4" />
          {full ? "Limite de regras" : "Acrescentar regra"}
        </button>
      </div>
    </div>
  );
}
