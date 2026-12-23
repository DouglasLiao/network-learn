"use client";

import { useState } from "react";

export type HeaderField = { name: string; bits: number; text: string };

type HeaderDiagramProps = { label: string; fields: readonly HeaderField[]; initial: number };

/** Protocol header drawn to scale, 32 bits per row. Each field explains itself when chosen. */
export default function HeaderDiagram({ label, fields, initial }: HeaderDiagramProps) {
  const [selected, setSelected] = useState(initial);
  const field = fields[selected];

  return (
    <div>
      <div className="grid grid-cols-32 gap-0.5" role="group" aria-label={label}>
        {fields.map(({ name, bits }, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={i === selected}
            onClick={() => setSelected(i)}
            style={{ gridColumn: `span ${bits}` }}
            className="header-field"
          >
            {name}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="mt-3 min-h-20">
        <strong>
          {field.name}, {field.bits} bits.
        </strong>{" "}
        {field.text}
      </p>
    </div>
  );
}
