import { usesTunnel, type TunnelState } from "@/engines/vpn/tunnel"

/** Where things stand between two packets. The lesson has a text for each answer. */
export function describeTunnel({ settings, result }: TunnelState) {
  if (result === null) return settings.route
  if (result !== "delivered") return result
  if (settings.target === "internal") return "internal"
  return usesTunnel(settings) ? "siteByCompany" : "siteDirect"
}
