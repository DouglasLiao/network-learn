import type { GatewayState } from "@/engines/vpn/gateway"

/** Where things stand between two packets. The lesson has a text for each answer. */
export function describeGateway({ protection, refusal, fooled, held, next }: GatewayState) {
  if (refusal) return refusal
  if (held) return protection === "none" ? "heldAnonymous" : "heldNumbered"
  if (next === 1) return protection
  return fooled > 0 ? "fooled" : "delivered"
}
