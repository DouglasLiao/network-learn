"use client"

import { useTranslations } from "next-intl"
import { Eye, LockKeyhole, LockKeyholeOpen } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import { CAESAR_RANGE, CIPHERS, MAX_MESSAGE_LENGTH } from "@/constants/security"
import { TAGS } from "@/content/rich"
import { ALICE, BOB, tryEveryKey, type CipherId } from "@/engines/security/ciphers"
import type { Courier } from "@/hooks/useCourier"
import { completeMission } from "@/lib/progress"

export function CipherControls({ courier }: { courier: Courier }) {
  const t = useTranslations("security.lab.ciphers")
  const { message, cipher, caesarKey, envelope, arrived, copied, opened, change, send, intercept, open } = courier
  const empty = message.trim() === ""
  const canOpen = arrived && !opened

  return (
    <>
      <label className="control">
        {t("message")}
        <input
          type="text"
          className="border-2 border-ink-muted bg-night px-2"
          value={message}
          maxLength={MAX_MESSAGE_LENGTH}
          onChange={({ target }) => change({ message: target.value })}
        />
      </label>
      <label className="control">
        {t("with")}
        <select value={cipher} onChange={({ target }) => change({ cipher: target.value as CipherId })}>
          {CIPHERS.map((id) => (
            <option key={id} value={id}>
              {t(`names.${id}`)}
            </option>
          ))}
        </select>
      </label>
      {cipher === "caesar" && (
        <label className="control">
          <span>{t.rich("key", { value: caesarKey, ...TAGS })}</span>
          <input
            type="range"
            {...CAESAR_RANGE}
            value={caesarKey}
            onChange={({ target }) => change({ caesarKey: target.valueAsNumber })}
          />
        </label>
      )}
      <div className="flex flex-wrap gap-1.5">
        <button type="button" className="button button-primary" aria-disabled={empty} onClick={() => !empty && send()}>
          <LockKeyhole aria-hidden="true" className="size-4" />
          {t("seal")}
        </button>
        <button type="button" className="button" aria-disabled={!envelope || copied} onClick={intercept}>
          <Eye aria-hidden="true" className="size-4" />
          {t("intercept")}
        </button>
        <button
          type="button"
          className="button"
          aria-disabled={!canOpen}
          onClick={() => {
            if (!canOpen) return
            open()
            if (cipher === "public" && copied) completeMission("seguranca-chave-publica")
          }}
        >
          <LockKeyholeOpen aria-hidden="true" className="size-4" />
          {t("open")}
        </button>
      </div>
    </>
  )
}

/** The message at each end and on the way. */
export function CipherSteps({ courier: { message, envelope, arrived, opened } }: { courier: Courier }) {
  const t = useTranslations("security.lab.ciphers")
  const steps = [
    { who: t("aliceWrites"), text: message, note: t("stillOpen") },
    {
      who: t("onTheWay"),
      text: envelope?.sealed ?? "…",
      note: envelope
        ? t("sealedNote", { ...envelope.size, work: envelope.work.seal })
        : t("nothingSent"),
    },
    {
      who: t("bobReads"),
      text: envelope && opened ? envelope.opened : "…",
      note:
        envelope && opened
          ? `${t(`openedWith.${envelope.cipher}`)} ${t("openedNote", { work: envelope.work.open })}`
          : arrived
            ? t("arrivedSealed")
            : t("nothingArrived"),
    },
  ]
  return (
    <ol aria-live="polite" className="grid gap-3 sm:grid-cols-3">
      {steps.map(({ who, text, note }) => (
        <li key={who} className="min-w-0">
          <h2 className="font-display text-lg font-semibold">{who}</h2>
          <p className="mt-1 h-16 overflow-y-auto bg-night p-2 font-mono text-xs break-words">{text}</p>
          <p className="mt-1 text-xs text-ink-soft">{note}</p>
        </li>
      ))}
    </ol>
  )
}

/** What Eve can do with her copy, which depends on the keys that she can know. */
export function EveView({ courier }: { courier: Courier }) {
  const t = useTranslations("security.lab.eve")
  const { message, envelope, copied, guess, setGuess } = courier
  const [bob, alice] = [BOB, ALICE].map(({ public: { exponent, n } }) => `(${exponent}, ${n})`)
  const broken = guess !== null && envelope !== null && tryEveryKey(envelope.sealed)[guess - 1].text === message

  return (
    <>
      <dl className="mb-3 flex gap-6">
        <Figure label={t("bobKey")} value={bob} />
        <Figure label={t("aliceKey")} value={alice} />
      </dl>
      <h2 className="font-display text-lg font-semibold">{t("title")}</h2>
      {!copied || !envelope ? (
        <p className="mt-1 text-sm text-ink-soft">
          {t("nothing")}
        </p>
      ) : envelope.cipher === "caesar" ? (
        <>
          <p aria-live="polite" className="mt-1 mb-2 text-sm text-ink-soft">
            {guess === null ? t("noKey") : broken ? t("broken", { key: guess }) : t("wrong")}
          </p>
          <ol className="h-52 overflow-y-auto border-2 border-ink/25 text-sm">
            {tryEveryKey(envelope.sealed).map(({ key, text }) => (
              <li key={key}>
                <button
                  type="button"
                  className={`flex w-full cursor-pointer gap-2 px-2 py-0.5 text-left ${
                    key === guess ? (broken ? "bg-done text-night" : "bg-danger text-night") : ""
                  }`}
                  onClick={() => {
                    setGuess(key)
                    if (text === message) completeMission("seguranca-cesar")
                  }}
                >
                  <span className="w-14 shrink-0 tabular-nums">{t("key", { key })}</span>
                  <span className="min-w-0 font-mono break-words">{text}</span>
                </button>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <>
          <p className="mt-1 bg-night p-2 font-mono text-xs break-words">{envelope.seenByEve}</p>
          <p className="mt-2 text-sm text-ink-soft">
            {t(envelope.cipher)}
          </p>
        </>
      )}
    </>
  )
}
