"use client";

import { useState } from "react";

const FIELDS = [
  { name: "Porta de origem", bits: 16, text: "Identifica o programa que enviou. No cliente, costuma ser uma porta temporária escolhida pelo sistema." },
  { name: "Porta de destino", bits: 16, text: "Identifica o programa que deve receber. HTTPS usa a 443 por padrão." },
  { name: "Número de sequência", bits: 32, text: "Posição do primeiro byte deste segmento no fluxo. O TCP conta bytes; o simulador conta segmentos para simplificar." },
  { name: "Número de confirmação", bits: 32, text: "Próximo byte que o destinatário espera. Confirma, de uma vez, tudo o que veio antes." },
  { name: "Tam.", bits: 4, text: "Tamanho do cabeçalho em palavras de 32 bits. Vai de 5 (20 bytes) a 15 (60 bytes)." },
  { name: "Res.", bits: 4, text: "Bits reservados para uso futuro." },
  { name: "Flags", bits: 8, text: "Sinais de controle. SYN abre a conexão, ACK indica que a confirmação vale, FIN encerra e RST aborta." },
  { name: "Janela", bits: 16, text: "Quanto o destinatário ainda consegue guardar. É o controle de fluxo: a janela do destinatário no simulador." },
  { name: "Checksum", bits: 16, text: "Soma de verificação do cabeçalho, dos dados e de parte do cabeçalho IP. Detecta corrupção." },
  { name: "Ponteiro urgente", bits: 16, text: "Só vale com a flag URG. Quase não é usado hoje." },
] as const;

/** The fixed 20 bytes of a TCP header, 32 bits per row. */
export default function SegmentHeader() {
  const [selected, setSelected] = useState(2);
  const field = FIELDS[selected];

  return (
    <div>
      <div className="grid grid-cols-32 gap-0.5" role="group" aria-label="Campos do cabeçalho TCP">
        {FIELDS.map(({ name, bits }, i) => (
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
