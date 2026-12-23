import type { CallState, CallStep } from "@/engines/voice/call"

/** Where things stand between two conversations. */
export function describeCall(call: CallState, said: readonly CallStep[]) {
  if (call.phase === "ringing") return { title: "Está tocando", detail: "Ainda não há voz. Decida pelo Beto: atender ou recusar." }
  if (call.phase === "talking") {
    return { title: "Vocês estão conversando", detail: "A voz vai direto de um telefone ao outro. O servidor SIP saiu de cena." }
  }
  if (call.failure === "unavailable") {
    return { title: "Ninguém para atender", detail: "O telefone do Beto está desligado, e o servidor só leva a quem se registrou." }
  }
  if (call.failure === "format") {
    return { title: "Sem formato em comum", detail: "Os telefones se acharam, mas nenhum entenderia o som do outro." }
  }
  if (call.failure === "busy") return { title: "O Beto recusou", detail: "Para você, soa como ocupado. Nenhuma voz foi enviada." }
  const last = said.at(-1)
  if (last?.to === "beto") return { title: "O Beto mudou o registro", detail: "Ligue para o mesmo nome: o servidor sabe aonde levar." }
  if (last) return { title: "Ligação encerrada", detail: "Ligue de novo, ou mude antes o telefone do Beto." }
  return { title: "Pronto para ligar", detail: "Você só sabe o nome do Beto. Achar o telefone dele é trabalho do SIP." }
}
