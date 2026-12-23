import { HOSTS } from "@/constants/link"
import type { MediumState } from "@/engines/link/shared-medium"

export function describeMedium({ stations, collisions, delivered }: MediumState) {
  const those = (status: string) => HOSTS.filter((id) => stations[id].status === status)
  const [jamming, sending, waiting, backingOff] = ["jamming", "sending", "waiting", "backing-off"].map(those)
  if (jamming.length > 0) {
    return { name: "Colisão", detail: `${jamming.join(" e ")} parou de enviar e avisa a todos com o sinal de reforço.` }
  }
  if (sending.length > 1) {
    return { name: "Dois ao mesmo tempo", detail: `${sending.join(" e ")} ouviram o cabo livre. Ninguém percebeu ainda.` }
  }
  if (sending.length === 1) {
    const others = waiting.length > 0 ? ` ${waiting.join(" e ")} espera o cabo ficar livre.` : ""
    return { name: `${sending[0]} está enviando`, detail: `Todos no cabo ouvem o quadro.${others}` }
  }
  if (backingOff.length > 0) {
    return { name: "Esperando para tentar de novo", detail: "Cada um sorteou um tempo. Quem tirou o menor vai primeiro." }
  }
  if (waiting.length > 0) {
    return { name: "Cabo ocupado", detail: `${waiting.join(" e ")} ainda ouve um sinal passando, e espera.` }
  }
  if (delivered > 0) {
    return { name: "Cabo livre", detail: collisions > 0 ? "Os quadros que colidiram foram reenviados." : "O quadro chegou inteiro." }
  }
  return { name: "Cabo livre", detail: "Antes de enviar, cada computador escuta. Mesmo assim, dois podem começar juntos." }
}
