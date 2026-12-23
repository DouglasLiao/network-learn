export const FRAME_PARTS = [
  ["Destino", "6 bytes", "MAC de quem deve ficar com o quadro. Vem primeiro para o switch decidir cedo."],
  ["Origem", "6 bytes", "MAC de quem enviou. É com ele que o switch aprende."],
  ["Tipo", "2 bytes", "O que vem dentro: 0x0800 é IPv4, 0x86DD é IPv6, 0x0806 é ARP."],
  ["Dados", "46 a 1500 bytes", "O datagrama. Se for curto demais, recebe um enchimento até 46 bytes."],
  ["FCS", "4 bytes", "O CRC-32 calculado sobre todos os campos anteriores."],
] as const

/** 10 Mb/s Ethernet, the one that used CSMA/CD. */
export const CSMA_CD = [
  ["Unidade de espera", "51,2 µs, o tempo de 512 bits"],
  ["Sinal de reforço", "32 bits, para todos notarem"],
  ["Sorteio", "De 0 a 2ⁿ − 1, após n colisões"],
  ["Limite do sorteio", "De 0 a 1023, a partir da 10ª"],
  ["Desistência", "Após 16 tentativas"],
] as const

export const SPECS = [
  ["Endereço MAC", "48 bits, em hexadecimal"],
  ["Broadcast", "FF:FF:FF:FF:FF:FF"],
  ["Quadro Ethernet", "64 a 1518 bytes, sem o preâmbulo"],
  ["MTU", "1500 bytes de dados"],
  ["CRC da Ethernet", "32 bits"],
  ["Tabela do switch", "Costuma esquecer em 300 s"],
] as const
