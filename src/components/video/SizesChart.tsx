import { SIZE_CHART, SIZE_COUNT } from "@/constants/video"

const { width, height, plot, top } = SIZE_CHART
const SLOT = (plot.right - plot.left) / SIZE_COUNT
const y = (size: number) => plot.bottom - (Math.min(size, top) / top) * (plot.bottom - plot.top)

type SizesChartProps = {
  seen: readonly number[]
  /** Sizes of the film being compared, with the padding. */
  film: readonly number[]
  filmName: string
  mismatch: number
}

/** Sizes seen on the network over those of a film. A part that does not fit is marked. */
export default function SizesChart({ seen, film, filmName, mismatch }: SizesChartProps) {
  const result = mismatch === -1 ? "Todas batem até agora." : `A parte ${mismatch + 1} não bate.`
  return (
    <figure>
      <figcaption className="font-display text-lg font-semibold">Visto e catálogo</figcaption>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Tamanhos de ${seen.length} partes vistas, comparados com ${filmName}. ${seen.length > 0 ? result : ""}`}
        className="w-full"
      >
        {[0, top / 2, top].map((size) => (
          <g key={size}>
            <path d={`M${plot.left} ${y(size)}H${plot.right}`} className="stroke-ink/15" />
            <text x={plot.left - 6} y={y(size) + 4} textAnchor="end" className="chart-text">
              {size / 1000}
            </text>
          </g>
        ))}
        {film.map((size, i) => {
          const x = plot.left + i * SLOT
          return (
            <g key={i}>
              {i === mismatch && <rect x={x} y={plot.top} width={SLOT} height={plot.bottom - plot.top} className="fill-danger/45" />}
              {i < seen.length && (
                <rect x={x + 3} y={y(seen[i])} width={SLOT - 6} height={plot.bottom - y(seen[i])} className="fill-packet" />
              )}
              <path d={`M${x + 1} ${y(size)}h${SLOT - 2}`} className="stroke-chart-violet" strokeWidth="3" />
              {(i === 0 || i % 4 === 3) && (
                <text x={x + SLOT / 2} y={plot.bottom + 16} textAnchor="middle" className="chart-text">
                  {i + 1}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      <p className="text-xs text-ink-soft">
        Em MB, parte por parte. As barras passaram pela rede. Os traços são de {filmName}. O vermelho marca onde não bate.
      </p>
    </figure>
  )
}
