import Figure from "@/components/lesson/Figure"
import { SLOT_MICROSECONDS } from "@/constants/link"
import type { MediumState } from "@/engines/link/shared-medium"

const inMicroseconds = (slots: number) =>
  (slots * SLOT_MICROSECONDS).toLocaleString("pt-BR", { maximumFractionDigits: 1 })

/** What each station drew after each collision, and the totals. */
export default function BackoffPanel({ state }: { state: MediumState }) {
  const { collisions, delivered, waited, draws } = state
  return (
    <>
      <dl className="mb-3 flex gap-6">
        <Figure label="Entregues" value={String(delivered)} />
        <Figure label="Colisões" value={String(collisions)} />
        <Figure label="Recuo total, em µs" value={inMicroseconds(waited)} />
      </dl>
      <h2 className="font-display text-lg font-semibold">Sorteios do recuo</h2>
      {draws.length === 0 ? (
        <p className="mt-1 text-sm text-ink-soft">
          Depois de uma colisão, cada computador sorteia quanto esperar. O sorteio aparece aqui.
        </p>
      ) : (
        <table className="mt-1 w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-ink-muted">
              <th scope="col" className="font-normal">
                Quem
              </th>
              <th scope="col" className="font-normal">
                Colisão
              </th>
              <th scope="col" className="font-normal">
                Sorteou
              </th>
              <th scope="col" className="font-normal">
                Espera
              </th>
            </tr>
          </thead>
          <tbody>
            {draws.map(({ id, station, attempt, slots, most }) => (
              <tr key={id} className="border-t border-ink/15">
                <th scope="row" className="py-0.5 text-left">
                  {station}
                </th>
                <td>{`${attempt}ª`}</td>
                <td>{`${slots}, de 0 a ${most}`}</td>
                <td className="tabular-nums">{`${inMicroseconds(slots)} µs`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="mt-2 text-xs text-ink-soft">
        {`Cada unidade vale ${inMicroseconds(1)} µs: a ida e volta no maior cabo permitido, a 10 Mb/s.`}
      </p>
    </>
  )
}
