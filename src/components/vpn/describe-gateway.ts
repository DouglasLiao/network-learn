import { PROTECTIONS, type Protection } from "@/constants/vpn"
import type { GatewayState, Refusal } from "@/engines/vpn/gateway"

export const protectionName = (id: Protection) => PROTECTIONS.find((protection) => protection.id === id)?.label ?? ""

const REFUSED: Record<Refusal, { title: string, detail: string }> = {
  altered: { title: "O gateway notou a mudança", detail: "Um byte trocado já basta. O número continua livre para o pacote verdadeiro." },
  repeated: { title: "A cópia foi barrada", detail: "Era idêntica ao original, mas o número já tinha chegado." },
  late: { title: "Um pacote bom ficou de fora", detail: "Eva não quebrou nada, só atrasou. Quem enviou vai precisar mandar outro." },
}

const START: Record<Protection, { title: string, detail: string }> = {
  none: { title: "Um túnel, e mais nada", detail: "Os pacotes vão um dentro do outro, sem cifra nem conferência." },
  ah: { title: "Com AH, tudo é conferido", detail: "Cada pacote leva um número e uma conta feita com a chave." },
  esp: { title: "Com ESP, conferido e cifrado", detail: "Número, conta de integridade e conteúdo que só o gateway lê." },
}

/** Where things stand between two packets. */
export function describeGateway({ protection, refusal, fooled, held, delivered, next }: GatewayState) {
  if (refusal) return REFUSED[refusal]
  if (held) {
    return protection === "none"
      ? { title: "Eva está com um pacote", detail: "Sem número, ninguém percebe a falta." }
      : { title: "Eva está com um pacote", detail: "Solte-o já, e ele entra. Mande outros antes, e a janela pode deixá-lo para trás." }
  }
  if (next === 1) return START[protection]
  if (fooled > 0) return { title: "O servidor foi enganado", detail: "Um pacote de Eva foi obedecido como se fosse seu. Escolha AH ou ESP." }
  return { title: "Tudo entregue", detail: `O servidor recebeu ${delivered} ${delivered === 1 ? "pacote" : "pacotes"}, todos seus.` }
}
