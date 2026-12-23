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

export const SPECS = [
  ["Ethernet", "14 bytes na frente e 4 no fim"],
  ["IPv4 sem opções", "20 bytes"],
  ["TCP sem opções", "20 bytes"],
  ["Total por pacote", "58 bytes de cabeçalhos"],
  ["Maior dado por pacote", "1460 bytes, com MTU de 1500"],
  ["Aproveitamento", "96% num pacote cheio"],
] as const
