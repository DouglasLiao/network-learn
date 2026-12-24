import type { DeviceId } from "@/constants/wifi"
import { isSelfAssigned, type DhcpMessage, type HomeState } from "@/engines/wifi/dhcp"

type Talk = { device: DeviceId, messages: readonly DhcpMessage[] }

/** Result of the latest conversation, or what the network looks like without one. */
export function describeTalk(talk: Talk | null, { online, clock }: HomeState) {
  if (!talk) return clock > 0 ? "waited" : "empty"
  if (isSelfAssigned(online[talk.device])) return "stranded"
  return talk.messages.length === 2 ? "returned" : "gained"
}
