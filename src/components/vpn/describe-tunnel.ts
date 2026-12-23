import { LARGEST_INSIDE, type TunnelState, usesTunnel } from "@/engines/vpn/tunnel"

/** Where things stand between two packets. */
export function describeTunnel({ settings, result }: TunnelState) {
  const { route, target } = settings
  if (result === "private") {
    return { title: "A internet não sabe onde fica", detail: "O servidor interno tem um endereço privado. Ligue a VPN para alcançá-lo." }
  }
  if (result === "size") {
    return {
      title: "Não coube no túnel",
      detail: `Com o embrulho, passaria do limite do enlace. Mande pacotes de até ${LARGEST_INSIDE} bytes.`,
    }
  }
  if (result === "delivered") {
    if (target === "internal") {
      return { title: "Chegou ao servidor interno", detail: "Para ele, você está no escritório. Para o café, você só falou com o gateway." }
    }
    return usesTunnel(settings)
      ? { title: "Chegou ao site, pela empresa", detail: "O site vê o endereço da empresa, e o café não sabe que site é." }
      : { title: "Chegou ao site, direto", detail: "O caminho foi mais curto, e o café viu para onde você foi." }
  }
  if (route === "off") return { title: "Você está num café", detail: "Sem VPN, seus pacotes saem como os de todo mundo." }
  return route === "all"
    ? { title: "Tudo vai pelo túnel", detail: "Até o que não é da empresa passa por ela." }
    : { title: "Só a empresa vai pelo túnel", detail: "O resto sai direto, sem dar a volta." }
}
