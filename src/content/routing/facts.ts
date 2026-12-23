import type { HeaderField } from "@/components/lesson/HeaderDiagram"

/** The fixed 20 bytes of the header. */
export const IPV4_FIELDS: readonly HeaderField[] = [
  { name: "Versão", bits: 4, text: "Vale 4 no IPv4." },
  { name: "Tam.", bits: 4, text: "Tamanho do cabeçalho em palavras de 32 bits. Sem opções, vale 5 (20 bytes)." },
  { name: "Serviço", bits: 8, text: "Marca a prioridade do pacote e permite avisar sobre congestionamento (DSCP e ECN)." },
  { name: "Tamanho total", bits: 16, text: "Cabeçalho mais dados, em bytes. O máximo é 65.535." },
  { name: "Identificação", bits: 16, text: "Agrupa os fragmentos de um mesmo datagrama." },
  { name: "Flags", bits: 3, text: "Dizem se o datagrama pode ser fragmentado e se ainda há fragmentos depois deste." },
  { name: "Deslocamento", bits: 13, text: "Posição deste fragmento no datagrama original, em blocos de 8 bytes." },
  { name: "TTL", bits: 8, text: "Cada roteador subtrai 1. Ao chegar a zero, o pacote é descartado. Impede que ele circule para sempre." },
  { name: "Protocolo", bits: 8, text: "Quem recebe o conteúdo no destino: 6 é TCP, 17 é UDP, 1 é ICMP." },
  { name: "Checksum", bits: 16, text: "Protege só o cabeçalho. É recalculado a cada salto, porque o TTL muda. O IPv6 o eliminou." },
  { name: "Endereço de origem", bits: 32, text: "Quem enviou. Um NAT no caminho pode trocá-lo pelo endereço público da rede." },
  { name: "Endereço de destino", bits: 32, text: "Para onde vai. É com ele que cada roteador consulta sua tabela." },
]

export const ALGORITHMS_COMPARED = [
  ["O que cada um sabe", "Estado de enlace: o mapa inteiro. Vetor: só o que os vizinhos dizem"],
  ["Mensagens", "Estado de enlace: para todos, quando algo muda. Vetor: só para os vizinhos"],
  ["Notícia ruim", "Estado de enlace: todos recalculam. Vetor: pode criar laços e contar até o infinito"],
  ["Usado por", "Estado de enlace: OSPF. Vetor: RIP"],
] as const

/** A datagram of 4000 bytes over a link that carries 1500: 3980 bytes of data, 1480 at a time. */
export const FRAGMENTS = [
  ["1º fragmento", "1.480 bytes de dados, deslocamento 0, há mais"],
  ["2º fragmento", "1.480 bytes de dados, deslocamento 185, há mais"],
  ["3º fragmento", "1.020 bytes de dados, deslocamento 370, é o último"],
] as const

export const SPECS = [
  ["Endereço IPv4", "32 bits"],
  ["Endereço IPv6", "128 bits"],
  ["Cabeçalho IPv4", "20 a 60 bytes"],
  ["Cabeçalho IPv6", "40 bytes, fixo"],
  ["OSPF", "Estado de enlace, usa Dijkstra"],
  ["RIP", "Vetor de distâncias, até 15 saltos"],
  ["BGP", "Entre provedores, segue políticas"],
] as const

export const PRIVATE_RANGES = [
  ["10.0.0.0/8", "16.777.216 endereços"],
  ["172.16.0.0/12", "1.048.576 endereços"],
  ["192.168.0.0/16", "65.536 endereços"],
] as const

export const INITIAL_TTLS = [
  ["Linux e macOS", "64"],
  ["Windows", "128"],
  ["Máximo", "255, porque o campo tem 8 bits"],
] as const
