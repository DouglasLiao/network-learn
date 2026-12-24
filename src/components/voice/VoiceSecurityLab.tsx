"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { Ear, Mic, Phone, SkipForward } from "lucide-react"

import EventText from "@/components/lesson/EventText"
import LabLayout, { Panel } from "@/components/lesson/LabLayout"
import LessonStage from "@/components/lesson/LessonStage"
import ModeSwitch from "@/components/lesson/ModeSwitch"
import SpeedSelect from "@/components/lesson/SpeedSelect"
import type { Tab } from "@/components/lesson/Tabs"
import {
  CALLEE_NETWORKS,
  CIPHERS,
  CODINGS,
  OFFERS,
  OUTSIDE,
  PATH_LEGEND,
  PATH_PLACES,
  SECURITY_MODES,
  SENTENCES,
  TAP_LEGEND,
  type CalleeNetwork,
  type Offer,
  type PathPlace,
  type SecurityMode,
} from "@/constants/voice"
import type { Mission } from "@/content/lessons"
import { useVoicePath } from "@/hooks/useVoicePath"
import { useWiretap } from "@/hooks/useWiretap"
import { completeMission } from "@/lib/progress"

import { describePath } from "./describe-path"
import { describeTap } from "./describe-tap"
import DoorTable from "./DoorTable"
import TapPanel from "./TapPanel"

const NatStage = dynamic(() => import("@/scenes/lessons/NatStage"), { ssr: false })
const VoiceTapStage = dynamic(() => import("@/scenes/lessons/VoiceTapStage"), { ssr: false })

export default function VoiceSecurityLab({ missions, tabs }: { missions: readonly Mission[], tabs: readonly Tab[] }) {
  const t = useTranslations("voice-security.lab")
  const shared = useTranslations("voice-shared.lab")
  const common = useTranslations("common.lesson")
  const [mode, setMode] = useState<SecurityMode>("path")
  const path = useVoicePath()
  const tap = useWiretap()
  const spying = mode === "spy"

  const { reached, offer, stunFailed } = path.state
  const bothHeard = reached.ana && reached.beto
  const readRhythm = tap.right && tap.settings.cipher === "sealed" && tap.settings.coding === "variable"
  useEffect(() => {
    if (bothHeard && offer !== "relay") completeMission("voz-seguranca-caminho")
    if (bothHeard && offer === "relay" && stunFailed) completeMission("voz-seguranca-repasse")
    if (readRhythm) completeMission("voz-seguranca-ritmo")
  }, [bothHeard, offer, stunFailed, readRhythm])

  const nameOf = (place: PathPlace) => (place === "ana" ? shared("you") : t(`places.${place}`))
  const labelOf = (place: PathPlace) => (place === "server" ? t(`servers.${path.next.offer}`) : nameOf(place))

  const { current } = path
  const way = describePath(path.state)
  const ear = tap.finished ? describeTap(tap.settings, tap.sentence, tap.guessed) : tap.playing ? "speaking" : "ready"
  const sentence = t(`tap.sentences.${SENTENCES[tap.sentence].id}`)
  let title = t(`path.${way}.title`)
  let detail = t(`path.${way}.detail`, { address: OUTSIDE.ana })
  if (spying) {
    title = t(`ear.${ear}.title`, { sentence })
    detail = t(`ear.${ear}.detail`, { sentence })
  } else if (current) {
    title = shared("said", { who: nameOf(current.from), text: t(`messages.${current.message}`, current.values) })
    detail = t(`notes.${current.note}`, current.values)
  }
  const legend = (spying ? TAP_LEGEND : PATH_LEGEND).map(({ id, color }) => ({ color, label: t(`legend.${id}`) }))

  return (
    <LabLayout
      missions={missions}
      tabs={tabs}
      details={
        spying ? (
          <Panel label={t("panels.tap")} className="p-4">
            <TapPanel packets={tap.packets} cipher={tap.settings.cipher} now={tap.phase === "ready" ? -1 : tap.now} />
          </Panel>
        ) : (
          <Panel label={t("panels.doors")} className="p-4">
            <DoorTable state={path.state} />
          </Panel>
        )
      }
    >
      <LessonStage missions={missions} legend={legend}>
        {(stage) =>
          spying ? (
            <VoiceTapStage
              labels={[
                ...PATH_PLACES.filter((id) => id !== "server").map((id) => ({ id, text: nameOf(id), settled: true })),
                { id: "eve", text: t("places.eve"), settled: true },
              ]}
              packets={tap.packets}
              sealed={tap.settings.cipher === "sealed"}
              clock={tap.clock}
              playing={tap.playing}
              {...stage}
            />
          ) : (
            <NatStage
              labels={PATH_PLACES.map((id) => ({ id, text: labelOf(id), settled: true }))}
              state={path.state}
              current={current}
              playback={path.playback}
              {...stage}
            />
          )
        }
      </LessonStage>

      <Panel label={common("controls")} className="flex flex-wrap items-end gap-3 p-3">
        <ModeSwitch
          label={t("experiment")}
          options={SECURITY_MODES.map((id) => ({ id, label: t(`modes.${id}`) }))}
          value={mode}
          onChange={setMode}
        />
        {spying ? <TapControls tap={tap} /> : <PathControls path={path} />}
        <SpeedSelect />
      </Panel>

      <Panel label={spying ? shared("call") : t("panels.path")}>
        <div aria-live="polite" className="min-h-14">
          <EventText name={title} detail={detail} />
        </div>
        {spying ? <Guesses tap={tap} /> : <Ways reached={reached} />}
      </Panel>
    </LabLayout>
  )
}

type Path = ReturnType<typeof useVoicePath>
type Tap = ReturnType<typeof useWiretap>

function PathControls({ path: { playing, state, next, arrange, call, speak } }: { path: Path }) {
  const t = useTranslations("voice-security.lab")
  const canCall = !playing && !state.told
  const canTalk = !playing && state.told !== null
  return (
    <>
      <fieldset disabled={playing} className="contents">
        <label className="control">
          <span>{t("network")}</span>
          <select value={next.network} onChange={({ target }) => arrange({ network: target.value as CalleeNetwork })}>
            {CALLEE_NETWORKS.map((id) => (
              <option key={id} value={id}>
                {t(`networks.${id}`)}
              </option>
            ))}
          </select>
        </label>
        <label className="control">
          <span>{t("offer")}</span>
          <select value={next.offer} onChange={({ target }) => arrange({ offer: target.value as Offer })}>
            {OFFERS.map((id) => (
              <option key={id} value={id}>
                {t(`offers.${id}`)}
              </option>
            ))}
          </select>
        </label>
      </fieldset>
      <div role="group" aria-label={t("callGroup")} className="flex flex-wrap gap-1.5">
        <button
          type="button"
          className={`button ${state.told ? "" : "button-primary"}`}
          aria-disabled={!canCall}
          onClick={() => canCall && call()}
        >
          <Phone aria-hidden="true" className="size-4" />
          {t("call")}
        </button>
        {(["ana", "beto"] as const).map((who) => (
          <button
            key={who}
            type="button"
            className={`button ${state.told ? "button-primary" : ""}`}
            aria-disabled={!canTalk}
            onClick={() => canTalk && speak(who)}
          >
            <Mic aria-hidden="true" className="size-4" />
            {t(`speak.${who}`)}
          </button>
        ))}
      </div>
    </>
  )
}

function TapControls({ tap: { playing, finished, settings, configure, listen, finish } }: { tap: Tap }) {
  const t = useTranslations("voice-security.lab.tap")
  const shared = useTranslations("voice-shared.lab")
  return (
    <>
      <fieldset disabled={playing} className="contents">
        <ModeSwitch
          label={t("protection")}
          options={CIPHERS.map((id) => ({ id, label: t(`ciphers.${id}`) }))}
          value={settings.cipher}
          onChange={(cipher) => configure({ cipher })}
        />
        <ModeSwitch
          label={t("coding")}
          options={CODINGS.map((id) => ({ id, label: t(`codings.${id}`) }))}
          value={settings.coding}
          onChange={(coding) => configure({ coding })}
        />
      </fieldset>
      <button type="button" className="button button-primary" aria-disabled={playing} onClick={listen}>
        <Ear aria-hidden="true" className="size-4" />
        {t(finished ? "listenAgain" : "listen")}
      </button>
      <button type="button" className="button" aria-disabled={!playing} onClick={finish}>
        <SkipForward aria-hidden="true" className="size-4" />
        {shared("toEnd")}
      </button>
    </>
  )
}

/** Whether each voice reached the other side. */
function Ways({ reached }: { reached: Path["state"]["reached"] }) {
  const t = useTranslations("voice-security.lab.ways")
  return (
    <dl className="mt-2 flex flex-wrap gap-x-8 gap-y-1 text-sm">
      {(["ana", "beto"] as const).map((who) => (
        <div key={who} className="flex gap-2">
          <dt className="text-ink-soft">{t(who)}</dt>
          <dd className={`font-semibold ${reached[who] ? "text-done" : "text-ink-muted"}`}>
            {t(reached[who] ? "reached" : "missed")}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** The three sentences, for the reader to choose the one that was said. */
function Guesses({ tap: { finished, settings, guessed, sentence, guess } }: { tap: Tap }) {
  const t = useTranslations("voice-security.lab.tap")
  const open = finished && settings.cipher === "sealed" && guessed === null
  return (
    <div role="group" aria-label={t("question")} className="mt-2 flex flex-wrap gap-1.5">
      {SENTENCES.map(({ id }, i) => (
        <button
          key={id}
          type="button"
          className={`button ${guessed !== null && i === sentence ? "button-primary" : ""}`}
          aria-disabled={!open}
          onClick={() => open && guess(i)}
        >
          {t(`sentences.${id}`)}
        </button>
      ))}
    </div>
  )
}
