import { DEVICES_AT_HOME, LEASE_TIME, ROUTER_ADDRESS, type DeviceId } from "@/constants/wifi"
import { BROADCAST, isSelfAssigned, type DhcpMessage, type HomeState } from "@/engines/wifi/dhcp"

export function describeMessage({ kind, about }: DhcpMessage) {
  switch (kind) {
    case "discover":
      return "Para todos: há alguém que distribua endereços?"
    case "offer":
      return `Você pode usar ${about} por ${LEASE_TIME} minutos.`
    case "request":
      return `Para todos: quero ficar com ${about}.`
    case "ack":
      return `${about} é seu. A saída e o DNS são o ${ROUTER_ADDRESS}.`
  }
}

type Talk = { device: DeviceId, messages: readonly DhcpMessage[] }

/** Result of the latest conversation. */
export function describeTalk({ device, messages }: Talk, { online }: HomeState) {
  const { name } = DEVICES_AT_HOME[device]
  const address = online[device]
  if (isSelfAssigned(address)) {
    return {
      title: `${name} ficou sem endereço`,
      detail: `Ninguém respondeu, porque acabaram os endereços. O aparelho inventou ${address}, que não sai da rede local.`,
    }
  }
  return messages.length === 2
    ? {
        title: `${name} voltou com ${address}`,
        detail: "O empréstimo ainda valia. Bastou pedir o mesmo endereço, sem procurar nem receber oferta.",
      }
    : {
        title: `${name} ganhou ${address}`,
        detail: `Foram quatro mensagens. As do aparelho foram para ${BROADCAST}, porque ele ainda não tinha endereço.`,
      }
}
