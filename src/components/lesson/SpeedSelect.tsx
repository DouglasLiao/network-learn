import { SPEEDS } from "@/constants/interface"
import { useSpeed } from "@/hooks/useSpeed"

/**
 * Chooses how fast the simulation runs. Every lab has one, and it works in the middle of an animation. `inline` puts the
 * name beside it, for controls that already take two rows.
 */
export default function SpeedSelect({ inline = false }: { inline?: boolean }) {
  const { speed, setSpeed } = useSpeed()

  return (
    <label className={inline ? "control grid-flow-col items-center" : "control"}>
      Velocidade
      <select value={speed} onChange={({ target }) => setSpeed(Number(target.value))}>
        {SPEEDS.map((option) => (
          <option key={option} value={option}>
            {option.toLocaleString("pt-BR")}×
          </option>
        ))}
      </select>
    </label>
  )
}
