import { DEVICE_IDS, MAILBOX_PLACES } from "@/constants/email"
import type { MailboxState } from "@/engines/email/mailbox"

/** Where things stand while nobody talks to the server. */
export function describeMailbox({ protocol, server, devices, missed }: MailboxState) {
  if (protocol === "imap") {
    const behind = DEVICE_IDS.find((id) => devices[id].waiting.length > 0)
    if (behind) {
      return {
        title: `${MAILBOX_PLACES[behind]} com mudanças a enviar`,
        detail: "Sem rede, ele mexe só na própria cópia e anota tudo. Ligue a rede dele para contar ao servidor.",
      }
    }
    const away = DEVICE_IDS.find((id) => !devices[id].online)
    if (away) {
      return { title: `${MAILBOX_PLACES[away]} sem rede`, detail: "Ele ainda mostra o que tinha guardado. Mude algo nele, ou no outro." }
    }
    return { title: "Uma caixa, duas telas", detail: "A caixa de verdade é a do servidor. Leia, arquive ou apague num aparelho e olhe o outro." }
  }

  const holders = DEVICE_IDS.filter((id) => devices[id].downloaded.length > 0)
  if (protocol === "pop-delete") {
    if (missed) return { title: "A mensagem mora num aparelho só", detail: "Quem buscou primeiro ficou com ela, e o servidor a apagou. No outro, ela nunca vai aparecer." }
    if (holders.length > 0) return { title: "Baixou e apagou", detail: "O servidor ficou sem cópia do que saiu. Busque agora no outro aparelho." }
    return { title: "As mensagens esperam no servidor", detail: "No POP3, nada aparece sozinho. Um aparelho tem de buscar." }
  }
  if (holders.length === DEVICE_IDS.length) {
    return { title: "Cópias que não se conhecem", detail: "Leia ou apague num aparelho: o outro e o servidor não ficam sabendo." }
  }
  return {
    title: server.length > 0 && holders.length > 0 ? "Baixou, e o servidor guardou" : "As mensagens esperam no servidor",
    detail: "Busque nos dois aparelhos. Cada um terá a sua cópia.",
  }
}
