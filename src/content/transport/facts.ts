import type { HeaderField } from "@/components/lesson/HeaderDiagram"

/** The fixed 20 bytes of the header. */
export const TCP_FIELDS: readonly HeaderField[] = [
  { name: "Porta de origem", bits: 16, text: "Identifica o programa que enviou. No cliente, costuma ser uma porta temporária escolhida pelo sistema." },
  { name: "Porta de destino", bits: 16, text: "Identifica o programa que deve receber. HTTPS usa a 443 por padrão." },
  { name: "Número de sequência", bits: 32, text: "Posição do primeiro byte deste segmento no fluxo. O TCP conta bytes; o simulador conta segmentos para simplificar." },
  { name: "Número de confirmação", bits: 32, text: "Próximo byte que o destinatário espera. Confirma, de uma vez, tudo o que veio antes." },
  { name: "Tam.", bits: 4, text: "Tamanho do cabeçalho em palavras de 32 bits. Vai de 5 (20 bytes) a 15 (60 bytes)." },
  { name: "Res.", bits: 4, text: "Bits reservados para uso futuro." },
  { name: "Flags", bits: 8, text: "Sinais de controle. SYN abre a conexão, ACK indica que a confirmação vale, FIN encerra e RST aborta." },
  { name: "Janela", bits: 16, text: "Quanto o destinatário ainda consegue guardar. É o controle de fluxo: a janela do destinatário no simulador." },
  { name: "Checksum", bits: 16, text: "Soma de verificação do cabeçalho, dos dados e de parte do cabeçalho IP. Detecta corrupção." },
  { name: "Ponteiro urgente", bits: 16, text: "Só vale com a flag URG. Quase não é usado hoje." },
]

export const UDP_FIELDS: readonly HeaderField[] = [
  { name: "Porta de origem", bits: 16, text: "Opcional: vale zero se ninguém precisar responder." },
  { name: "Porta de destino", bits: 16, text: "Identifica o programa que deve receber. O DNS usa a 53." },
  { name: "Tamanho", bits: 16, text: "Cabeçalho mais dados, em bytes. O mínimo é 8, só o cabeçalho." },
  { name: "Checksum", bits: 16, text: "Detecta corrupção. É opcional no IPv4 e, em regra, obrigatório no IPv6." },
]

export const TCP_AND_UDP = [
  ["Conexão", "TCP abre antes de enviar. UDP envia direto."],
  ["Entrega", "TCP reenvia o que se perde. UDP não percebe a perda."],
  ["Ordem", "TCP entrega em ordem. UDP entrega como chegar."],
  ["Ritmo", "TCP se ajusta à rede. UDP deixa isso para o programa."],
  ["Uso comum", "TCP: páginas, e-mail, arquivos. UDP: DNS, chamadas, jogos."],
] as const

/** Ranges of IANA (RFC 6335). */
export const PORT_RANGES = [
  ["0 a 1023", "Bem conhecidas, dos serviços mais comuns"],
  ["1024 a 49151", "Registradas por programas"],
  ["49152 a 65535", "Dinâmicas, para uso temporário"],
] as const

export const COMMON_PORTS = [
  ["22", "SSH"],
  ["25", "SMTP, entre servidores de e-mail"],
  ["53", "DNS"],
  ["80", "HTTP"],
  ["443", "HTTPS"],
] as const

export const SPECS = [
  ["Cabeçalho", "20 a 60 bytes"],
  ["Portas", "16 bits (0 a 65.535)"],
  ["Número de sequência", "32 bits, conta bytes"],
  ["Abertura", "3 mensagens: SYN, SYN-ACK, ACK"],
  ["Encerramento", "FIN e ACK em cada sentido"],
  ["MSS típico", "1460 bytes, na Ethernet com IPv4"],
  ["Janela inicial", "Até 10 segmentos"],
  ["Retransmissão rápida", "3 ACKs duplicados"],
  ["Protocolo no IP", "6 (o UDP é 17)"],
  ["Cabeçalho do UDP", "8 bytes, sem janela nem confirmação"],
] as const
