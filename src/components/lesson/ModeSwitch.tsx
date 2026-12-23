type ModeSwitchProps<Id extends string> = {
  /** Name of the group, for screen readers. */
  label: string
  options: readonly { id: Id, label: string }[]
  value: Id
  onChange: (id: Id) => void
  className?: string
}

/** Buttons that choose one of a few modes, side by side. */
export default function ModeSwitch<Id extends string>({
  label,
  options,
  value,
  onChange,
  className = "flex flex-wrap gap-1.5",
}: ModeSwitchProps<Id>) {
  return (
    <div role="group" aria-label={label} className={className}>
      {options.map(({ id, label: text }) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === value}
          className="button mode-button"
          onClick={() => id !== value && onChange(id)}
        >
          {text}
        </button>
      ))}
    </div>
  )
}
