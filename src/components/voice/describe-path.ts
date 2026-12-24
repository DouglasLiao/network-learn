import { OUTSIDE } from "@/constants/voice"
import type { PathState } from "@/engines/voice/traversal"

/** Where things stand between two packets. */
export function describePath({ told, offer, network, spoke, reached }: PathState) {
  if (!told) {
    return {
      title: "Antes da voz, os endereços",
      detail: "No convite, cada telefone diz para onde mandar a voz. Escolha o endereço que vai nele e ligue.",
    }
  }
  if (reached.ana && reached.beto) {
    return offer === "relay"
      ? { title: "Os dois se ouvem, pelo repasse", detail: "Sempre dá certo, mas toda a voz faz uma volta a mais e ocupa um servidor." }
      : { title: "Os dois se ouvem, direto", detail: "Cada um falou, e com isso abriu a própria porta para a resposta do outro." }
  }
  if (reached.ana && offer === "own") {
    return {
      title: "Voz de um lado só",
      detail: "O Beto ouve você, mas responde para um endereço que só existe dentro da sua casa.",
    }
  }
  if (reached.ana) {
    return { title: "O Beto já ouve você", detail: "Ao falar, você também abriu a sua porta para a resposta dele. É a vez dele." }
  }
  if (reached.beto) {
    return { title: "Você já ouve o Beto", detail: "E, ao falar, ele abriu a porta dele para você. Fale de novo." }
  }
  if (!spoke.ana && !spoke.beto) {
    return { title: "Endereços trocados", detail: "Agora mande voz de cada lado e veja qual roteador deixa entrar." }
  }
  if (offer === "own") {
    return {
      title: "Ninguém se ouve",
      detail: `O convite levou um endereço de dentro de casa. Para o mundo, você é ${OUTSIDE.ana}.`,
    }
  }
  if (network === "strict" && spoke.ana && spoke.beto) {
    return {
      title: "O STUN não bastou",
      detail: "Para cada destino, o NAT exigente usa outra porta. A que o STUN viu não é a que fala com você.",
    }
  }
  return {
    title: "Barrado, mas não à toa",
    detail: "O pacote não entrou, mas abriu a porta de quem o mandou. Agora é a vez de o outro lado falar.",
  }
}
