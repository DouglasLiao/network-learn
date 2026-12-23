import type { TcpEvent } from "@/engines/transport/simulation"

export const describeEvent = ({ kind, seq }: Pick<TcpEvent, "kind" | "seq">) =>
  ({
    "congestion-avoidance": "Janela chegou ao limiar: cresce mais devagar",
    "fast-retransmit": `Três ACKs duplicados: reenvia o segmento ${seq}`,
    recovered: "Lacuna preenchida: recuperação concluída",
    timeout: `Timeout do segmento ${seq}: janela volta a 1`,
  })[kind]

export const formatNumber = (value: number) => value.toLocaleString("pt-BR", { maximumFractionDigits: 1 })
