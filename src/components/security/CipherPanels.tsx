"use client"

import { Eye, LockKeyhole, LockKeyholeOpen } from "lucide-react"

import Figure from "@/components/lesson/Figure"
import { CAESAR_RANGE, CIPHERS, MAX_MESSAGE_LENGTH } from "@/constants/security"
import { ALICE, BOB, tryEveryKey, type CipherId } from "@/engines/security/ciphers"
import type { Courier } from "@/hooks/useCourier"
import { completeMission } from "@/lib/progress"

export function CipherControls({ courier }: { courier: Courier }) {
  const { message, cipher, caesarKey, envelope, arrived, copied, opened, change, send, intercept, open } = courier
  const empty = message.trim() === ""
  const canOpen = arrived && !opened

  return (
    <>
      <label className="control">
        Mensagem de Alice
        <input
          type="text"
          className="border-2 border-ink-muted bg-night px-2"
          value={message}
          maxLength={MAX_MESSAGE_LENGTH}
          onChange={({ target }) => change({ message: target.value })}
        />
      </label>
      <label className="control">
        Cifrar com
        <select value={cipher} onChange={({ target }) => change({ cipher: target.value as CipherId })}>
          {Object.entries(CIPHERS).map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
      {cipher === "caesar" && (
        <label className="control">
          <span>
            Chave: <strong>{caesarKey}</strong>
          </span>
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
          Cifrar
        </button>
        <button type="button" className="button" aria-disabled={!envelope || copied} onClick={intercept}>
          <Eye aria-hidden="true" className="size-4" />
          Interceptar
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
          Decifrar
        </button>
      </div>
    </>
  )
}

const OPENED_WITH: Record<CipherId, string> = {
  caesar: "Com a mesma chave de Alice.",
  public: "Com a chave privada, que só Bob tem.",
  signature: "Com a chave pública de Alice. Se abriu, foi ela quem escreveu.",
}

/** The message at each end and on the way. */
export function CipherSteps({ courier: { message, envelope, arrived, opened } }: { courier: Courier }) {
  const steps = [
    { who: "Alice escreve", text: message, note: "Ainda aberta, no computador dela." },
    {
      who: "Na rede",
      text: envelope?.sealed ?? "…",
      note: envelope
        ? `${envelope.size.original} bytes viraram ${envelope.size.sealed}. Cifrar custou ${envelope.work.seal} contas.`
        : "Nada foi enviado ainda.",
    },
    {
      who: "Bob lê",
      text: envelope && opened ? envelope.opened : "…",
      note:
        envelope && opened
          ? `${OPENED_WITH[envelope.cipher]} Decifrar custou ${envelope.work.open} contas.`
          : arrived
            ? "Chegou, ainda cifrada."
            : "Nada chegou ainda.",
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
  const { message, envelope, copied, guess, setGuess } = courier
  const [bob, alice] = [BOB, ALICE].map(({ public: { exponent, n } }) => `(${exponent}, ${n})`)
  const broken = guess !== null && envelope !== null && tryEveryKey(envelope.sealed)[guess - 1].text === message

  return (
    <>
      <dl className="mb-3 flex gap-6">
        <Figure label="Chave pública de Bob" value={bob} />
        <Figure label="Chave pública de Alice" value={alice} />
      </dl>
      <h2 className="font-display text-lg font-semibold">O que Eva consegue ler</h2>
      {!copied || !envelope ? (
        <p className="mt-1 text-sm text-ink-soft">
          Nada por enquanto. Cifre uma mensagem e use Interceptar para dar a ela uma cópia.
        </p>
      ) : envelope.cipher === "caesar" ? (
        <>
          <p aria-live="polite" className="mt-1 mb-2 text-sm text-ink-soft">
            {broken
              ? `Quebrada: a chave era ${guess}. Foram no máximo 25 tentativas.`
              : guess === null
                ? "Ela não tem a chave, mas só existem 25. Qual destas linhas faz sentido?"
                : "Essa linha não faz sentido. Procure outra."}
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
                  <span className="w-14 shrink-0 tabular-nums">{`Chave ${key}`}</span>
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
            {envelope.cipher === "public"
              ? "A chave pública de Bob fecha, mas não abre. Falta a privada, que nunca saiu do computador dele."
              : "A chave pública de Alice abre a mensagem, e todos a têm. Isto prova quem escreveu, mas não guarda segredo."}
          </p>
        </>
      )}
    </>
  )
}
