import { BYTES_PER_ROW, LAYER_ORDER, LAYERS } from "@/constants/arrival"
import { currentLayer, type DeskState } from "@/engines/arrival/desk"
import { layoutOf } from "@/engines/arrival/frame"
import { cssColor } from "@/lib/colors"

/** Every byte of the frame, colored by layer. The one under inspection is filled. */
export default function HexDump({ desk }: { desk: DeskState }) {
  const { frame, opened } = desk
  const current = currentLayer(desk)
  const layout = layoutOf(frame)
  const ownerOf = (i: number) => LAYER_ORDER.find((id) => layout[id].some(([from, to]) => i >= from && i < to)) ?? "http"

  return (
    <>
      <h2 className="font-display text-lg font-semibold">{`Os ${frame.length} bytes do quadro`}</h2>
      <p className="mt-1 mb-2 text-sm text-ink-soft">{`Em destaque, os da camada de ${LAYERS[current].name}.`}</p>
      <div
        role="img"
        aria-label={`Conteúdo do quadro em hexadecimal, com ${frame.length} bytes`}
        className="overflow-x-auto bg-night p-2 font-mono text-[0.6875rem] leading-5"
      >
        {Array.from({ length: Math.ceil(frame.length / BYTES_PER_ROW) }, (_, row) => (
          <div key={row} className="flex w-max">
            <span className="mr-2 text-ink-muted">{(row * BYTES_PER_ROW).toString(16).padStart(2, "0")}</span>
            {Array.from(frame.subarray(row * BYTES_PER_ROW, (row + 1) * BYTES_PER_ROW), (byte, column) => {
              const owner = ownerOf(row * BYTES_PER_ROW + column)
              const color = cssColor(LAYERS[owner].color)
              const active = owner === current
              return (
                <span
                  key={column}
                  className={`w-[1.1rem] sm:w-[1.35rem] text-center ${active ? "font-bold text-night" : ""}`}
                  style={{
                    color: active ? undefined : color,
                    backgroundColor: active ? color : undefined,
                    opacity: LAYER_ORDER.indexOf(owner) < opened && !active ? 0.35 : 1,
                  }}
                >
                  {byte.toString(16).padStart(2, "0")}
                </span>
              )
            })}
          </div>
        ))}
      </div>
    </>
  )
}
