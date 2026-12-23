import type { HeaderField } from "@/components/lesson/HeaderDiagram"

export const ECHO_HEADER: readonly HeaderField[] = [
  { name: "Tipo", bits: 8, text: "8 é pedido de eco, 0 é resposta. Os outros números são avisos de erro e consultas." },
  { name: "Código", bits: 8, text: "Detalha o tipo. No eco, é sempre 0." },
  { name: "Checksum", bits: 16, text: "Protege a mensagem ICMP inteira. Muda na resposta, porque o tipo muda." },
  { name: "Identificador", bits: 16, text: "Diz qual programa perguntou, já que não há portas. A resposta o repete." },
  { name: "Sequência", bits: 16, text: "Sobe a cada pedido. Mostra qual resposta falta ou chegou fora de ordem." },
  { name: "Dados", bits: 32, text: "Qualquer conteúdo. Volta igual, e muitos programas guardam aqui a hora do envio." },
]

export const ICMP_TYPES = [
  ["0", "Resposta de eco"],
  ["3", "Destino inalcançável. O código diz o motivo"],
  ["5", "Redirecionamento: há um roteador melhor"],
  ["8", "Pedido de eco"],
  ["11", "Tempo excedido: o TTL zerou"],
  ["12", "Problema num campo do cabeçalho IP"],
] as const

export const UNREACHABLE_CODES = [
  ["0", "Não há rota para a rede"],
  ["1", "O computador não respondeu ao ARP"],
  ["3", "A porta UDP está fechada"],
  ["4", "O pacote é maior que a MTU e não pode ser dividido"],
  ["13", "Um filtro proibiu"],
] as const

export const PING_SPECS = [
  ["Protocolo, no IP", "1 no IPv4, 58 no IPv6"],
  ["Cabeçalho do eco", "8 bytes"],
  ["Dados, por padrão", "56 bytes no Linux e no macOS, 32 no Windows"],
  ["Pacote IP, no Linux", "84 bytes: 20 + 8 + 56"],
  ["Intervalo", "1 pedido por segundo"],
] as const

export const DELAYS = [
  ["Propagação", "Distância ÷ velocidade. Na fibra, 5 µs por km"],
  ["Transmissão", "Tamanho ÷ taxa. Num ping, quase nada"],
  ["Fila", "Varia com o movimento. É ela que faz o RTT oscilar"],
  ["Processamento", "Microssegundos em cada roteador"],
] as const

export const TRACE_VARIANTS = [
  ["Windows", "tracert envia pedidos de eco ICMP"],
  ["Linux e macOS", "traceroute envia UDP para portas altas. Com -I, usa ICMP"],
] as const

/** What each field of the reply is made of. */
export const REPLY_RECIPE = [
  ["Endereços IP", "Trocados entre si"],
  ["TTL", "Começa de novo, em 64 ou 128"],
  ["Tipo", "De 8 para 0"],
  ["Checksum", "Calculado outra vez"],
  ["Identificador e sequência", "Copiados do pedido"],
  ["Dados", "Copiados do pedido"],
] as const

export const ECHO_LIMITS = [
  ["Endereço de difusão", "Pedidos assim devem ser ignorados: um só faria a rede toda responder"],
  ["Respostas por segundo", "Sistemas e roteadores limitam o ICMP, então parte pode faltar sem haver defeito"],
  ["Prioridade", "Roteadores repassam rápido, mas respondem devagar: um salto lento nem sempre é um problema"],
] as const
