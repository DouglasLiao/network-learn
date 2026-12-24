"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react"

import { ACTIONS, DESTINATIONS, INITIAL_DRAFT, MAX_RULES, PORTS, SOURCES } from "@/constants/security"
import { shadowOf, type Rule } from "@/engines/security/policy"

function Choice<T extends string | number>({
  label,
  value,
  options,
  nameOf,
  onChange,
}: {
  label: string
  value: T
  options: readonly T[]
  nameOf: (option: T) => string
  onChange: (value: T) => void
}) {
  return (
    <label className="control">
      {label}
      <select value={value} onChange={({ target }) => onChange(options[target.selectedIndex])}>
        {options.map((option) => (
          <option key={option} value={option}>
            {nameOf(option)}
          </option>
        ))}
      </select>
    </label>
  )
}

type RuleListProps = {
  rules: readonly Rule[]
  /** Rule that decided the latest packet, if any. */
  activeId: number | null
  onChange: (rules: readonly Rule[]) => void
}

/** The firewall policy, in the order it is checked, and a form to extend it. */
export default function RuleList({ rules, activeId, onChange }: RuleListProps) {
  const t = useTranslations("security.lab.rules")
  const [draft, setDraft] = useState(INITIAL_DRAFT)
  const full = rules.length === MAX_RULES

  const swapWithNext = (i: number) => onChange([...rules.slice(0, i), rules[i + 1], rules[i], ...rules.slice(i + 2)])
  const add = () => {
    if (!full) onChange([...rules, { ...draft, id: Math.max(0, ...rules.map(({ id }) => id)) + 1 }])
  }

  return (
    <div className="grid gap-x-5 gap-y-3 xl:grid-cols-[minmax(0,1fr)_auto]">
      <ol className="space-y-1 text-sm lg:h-36 lg:overflow-y-auto">
        {rules.map((rule, i) => {
          const shadow = shadowOf(rules, i)
          const number = i + 1
          return (
            <li
              key={rule.id}
              className={`flex items-center gap-2 border-2 pl-2 ${rule.id === activeId ? "border-packet" : "border-ink/25"}`}
            >
              <span className="font-semibold tabular-nums">{i + 1}</span>
              <span className="min-w-0 flex-1 py-0.5">
                {t("rule", {
                  action: t(`actions.${rule.action}`),
                  source: t(`sources.${rule.source}`),
                  destination: t(`destinations.${rule.destination}`),
                  port: rule.port === "any" ? t("allPorts") : t("onePort", { port: String(rule.port) }),
                })}
                {shadow && (
                  <span className="block text-xs text-packet">{t("shadowed", { number: rules.indexOf(shadow) + 1 })}</span>
                )}
              </span>
              <span className="flex shrink-0">
                <button
                  type="button"
                  className="step-button"
                  aria-label={t("up", { number })}
                  disabled={i === 0}
                  onClick={() => swapWithNext(i - 1)}
                >
                  <ArrowUp aria-hidden="true" className="size-4" />
                </button>
                <button
                  type="button"
                  className="step-button"
                  aria-label={t("down", { number })}
                  disabled={i === rules.length - 1}
                  onClick={() => swapWithNext(i)}
                >
                  <ArrowDown aria-hidden="true" className="size-4" />
                </button>
                <button
                  type="button"
                  className="step-button"
                  aria-label={t("remove", { number })}
                  onClick={() => onChange(rules.filter(({ id }) => id !== rule.id))}
                >
                  <X aria-hidden="true" className="size-4" />
                </button>
              </span>
            </li>
          )
        })}
        <li className="list-none px-2 text-ink-soft">{t("default")}</li>
      </ol>

      <div role="group" aria-label={t("new")} className="grid grid-cols-2 content-start gap-2">
        <Choice
          label={t("action")}
          value={draft.action}
          options={ACTIONS}
          nameOf={(option) => t(`actions.${option}`)}
          onChange={(action) => setDraft({ ...draft, action })}
        />
        <Choice
          label={t("from")}
          value={draft.source}
          options={SOURCES}
          nameOf={(option) => t(`sources.${option}`)}
          onChange={(source) => setDraft({ ...draft, source })}
        />
        <Choice
          label={t("to")}
          value={draft.destination}
          options={DESTINATIONS}
          nameOf={(option) => t(`destinations.${option}`)}
          onChange={(destination) => setDraft({ ...draft, destination })}
        />
        <Choice
          label={t("port")}
          value={draft.port}
          options={PORTS}
          nameOf={(option) => t(`ports.${option}`)}
          onChange={(port) => setDraft({ ...draft, port })}
        />
        <button type="button" className="button col-span-2" aria-disabled={full} onClick={add}>
          <Plus aria-hidden="true" className="size-4" />
          {t(full ? "full" : "add")}
        </button>
      </div>
    </div>
  )
}
