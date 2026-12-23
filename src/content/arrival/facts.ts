export const NEXT_STEPS = [
  ["Tipo, na Ethernet", "0x0800 entrega ao IPv4"],
  ["Protocolo, no IP", "6 entrega ao TCP, 17 ao UDP"],
  ["Porta, no TCP", "80 entrega ao servidor web"],
  ["Host, no HTTP", "Escolhe o site dentro do servidor"],
] as const

export const CHECKS = [
  ["FCS", "Quadro inteiro", "Refeito a cada enlace"],
  ["Checksum do IP", "Só o cabeçalho IP", "Refeito a cada roteador"],
  ["Checksum do TCP", "Cabeçalho, dados e endereços", "Vai de ponta a ponta"],
] as const

/** What each step of the timeline costs on a first visit. */
export const STEP_COSTS = [
  ["DHCP", "2 idas e voltas na rede local"],
  ["ARP", "1 ida e volta na rede local"],
  ["DNS", "De 1 ida e volta a várias, conforme a memória"],
  ["TCP", "1 ida e volta até o servidor"],
  ["TLS 1.3", "1 ida e volta. No 1.2, eram 2"],
  ["HTTP", "1 ida e volta, mais o trabalho do servidor"],
] as const

export const SPECS = [
  ["Ethernet", "14 bytes na frente e 4 no fim"],
  ["IPv4 sem opções", "20 bytes"],
  ["TCP sem opções", "20 bytes"],
  ["Total por pacote", "58 bytes de cabeçalhos"],
  ["Maior dado por pacote", "1460 bytes, com MTU de 1500"],
  ["Aproveitamento", "96% num pacote cheio"],
] as const
