"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { Ear, Wifi } from "lucide-react"

import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import {
  AIR_COLORS,
  COMMON_PASSWORDS,
  JOIN_LEGEND,
  JOIN_STEPS,
  NETWORK_PASSWORDS,
  PASSWORD_LENGTH,
  type PasswordId,
} from "@/constants/wifi"
import type { Mission } from "@/content/lessons"
import { useJoin } from "@/hooks/useJoin"
import { completeMission } from "@/lib/progress"

import { JoinProgress, KeyTable } from "./JoinPanels"

const AirStage = dynamic(() => import("@/scenes/lessons/AirStage"), { ssr: false })

export default function JoinLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const { playback, playing, current, attempt, guess, tested, shown, connect, guessPassword, forget } = useJoin()
  const [network, setNetwork] = useState<PasswordId>("weak")
  const actual = NETWORK_PASSWORDS.find(({ id }) => id === network)?.password ?? ""
  const [typed, setTyped] = useState<string>(actual)
  const valid = typed.length >= PASSWORD_LENGTH.min
  const joined = !playing && attempt?.joined === true
  const refused = !playing && attempt?.joined === false

  useEffect(() => {
    if (joined) completeMission("wifi-entrar")
    if (refused) completeMission("wifi-recusa")
    if (tested.cracked && tested.resisted) completeMission("wifi-lista")
  }, [joined, refused, tested])

  const step = current && JOIN_STEPS[current.position]
  const { title, detail } = step
    ? { title: `${JOIN_STEPS.indexOf(step) + 1} de ${JOIN_STEPS.length}: ${step.name}`, detail: step.detail }
    : guess?.found
      ? {
          title: `Eva descobriu: ${guess.found}`,
          detail: "Ela refez a conta com senhas comuns até a assinatura bater. Ninguém na rede percebeu.",
        }
      : guess
        ? {
            title: "A lista de Eva falhou",
            detail: `Nenhuma das ${COMMON_PASSWORDS.length} senhas explica a assinatura. Uma senha longa e só sua não está em lista nenhuma.`,
          }
        : joined
          ? { title: "Conectado, com chave nova", detail: "Eva ouviu as dez mensagens. Será que elas bastam para descobrir a senha?" }
          : refused
            ? {
                title: "Senha errada, percebida na 2 de 4",
                detail: "A assinatura não bateu com a do roteador. Ele se cala, e é por isso que a recusa demora a aparecer.",
              }
            : { title: "Fora da rede", detail: "O roteador anuncia a rede Casa. Digite a senha e conecte." }

  const labels = [
    { id: "laptop", text: "Você" },
    { id: "router", text: "Roteador" },
    { id: "eve", text: "Eva, ouvindo" },
  ].map(({ id, text }) => ({
    id,
    text,
    settled: !current || id === current.from || id === current.to || current.to === "all",
  }))

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        <Panel label="Chaves" className="p-4 pb-1">
          <KeyTable attempt={attempt} shown={shown} />
        </Panel>
      }
    >
      <LessonStage missions={missions} legend={JOIN_LEGEND}>
        {(stage) => (
          <AirStage
            layout="join"
            labels={labels}
            playback={playback}
            current={
              current && { from: current.from, to: current.to, color: AIR_COLORS[step?.phase === "key" ? "key" : "open"] }
            }
            {...stage}
          />
        )}
      </LessonStage>

      <Panel label="Controles" className="flex flex-wrap items-end gap-3 p-3">
        <fieldset disabled={playing} className="contents">
          <label className="control">
            Senha da rede
            <select
              value={network}
              onChange={({ target }) => {
                const chosen = NETWORK_PASSWORDS.find(({ id }) => id === target.value) ?? NETWORK_PASSWORDS[0]
                setNetwork(chosen.id)
                setTyped(chosen.password)
                forget()
              }}
            >
              {NETWORK_PASSWORDS.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="control">
            Senha que você digita
            <input
              type="text"
              className="border-2 border-ink-muted bg-night px-2"
              value={typed}
              maxLength={PASSWORD_LENGTH.max}
              autoComplete="off"
              spellCheck={false}
              onChange={({ target }) => setTyped(target.value)}
            />
          </label>
        </fieldset>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            className="button button-primary"
            aria-disabled={playing || !valid}
            onClick={() => valid && connect(typed, actual)}
          >
            <Wifi aria-hidden="true" className="size-4" />
            Conectar
          </button>
          <button type="button" className="button" aria-disabled={!joined} onClick={guessPassword}>
            <Ear aria-hidden="true" className="size-4" />
            Testar a lista de Eva
          </button>
          {!valid && <p className="text-xs text-ink-soft">{`No WPA2, a senha tem pelo menos ${PASSWORD_LENGTH.min} caracteres.`}</p>}
        </div>
        <SpeedSelect />
      </Panel>

      <Panel label="Conversa">
        <div aria-live="polite" className="mb-2 min-h-16">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <p className="text-sm text-ink-soft">{detail}</p>
        </div>
        <JoinProgress shown={shown} current={current?.position} />
      </Panel>
    </LabLayout>
  )
}
