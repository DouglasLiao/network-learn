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
  ["Transmissão", "Tamanho ÷ taxa. Num enlace rápido, quase nada"],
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
  ["Endereço de difusão", "Pedidos assim podem ser ignorados, e costumam ser: um só faria a rede toda responder"],
  ["Respostas por segundo", "Sistemas e roteadores limitam o ICMP, então parte pode faltar sem haver defeito"],
  ["Prioridade", "Roteadores repassam rápido, mas respondem devagar: um salto lento nem sempre é um problema"],
] as const

export const ARP_MESSAGE: readonly HeaderField[] = [
  { name: "Rede", bits: 16, text: "Tipo de rede do enlace. 1 é Ethernet." },
  { name: "Protocolo", bits: 16, text: "Que endereço se quer traduzir. 0x0800 é IPv4." },
  { name: "Tam. MAC", bits: 8, text: "Bytes de um endereço do enlace. No Ethernet, 6." },
  { name: "Tam. IP", bits: 8, text: "Bytes de um endereço IP. No IPv4, 4." },
  { name: "Operação", bits: 16, text: "1 é pergunta, 2 é resposta." },
  { name: "MAC e IP de quem envia", bits: 32, text: "São 80 bits ao todo. Quem recebe a pergunta já aprende com eles o endereço de quem perguntou." },
  { name: "MAC e IP procurados", bits: 32, text: "São 80 bits ao todo. Na pergunta, o MAC não é conhecido e costuma ir zerado." },
]

export const NEXT_HOPS = [
  ["Mesma rede", "Pergunta pelo MAC do próprio alvo"],
  ["Outra rede", "Pergunta pelo MAC do roteador"],
  ["MAC na tabela", "Não pergunta nada"],
] as const

export const ARP_NUMBERS = [
  ["0x0806", "Tipo do quadro Ethernet que leva ARP"],
  ["28 bytes", "Mensagem ARP para IPv4 no Ethernet"],
  ["1 por segundo", "Máximo recomendado de perguntas pelo mesmo endereço"],
  ["Validade", "Muda com o sistema: de segundos a muitos minutos. Os livros citam 20"],
] as const

export const LOCAL_MESSAGES = [
  ["Host inacessível, dito pelo seu IP", "O ARP falhou. O alvo está desligado, ou o endereço não tem dono"],
  ["Destino inalcançável, dito por outro IP", "Um roteador do caminho não conseguiu entregar"],
  ["Esgotado o tempo", "O pedido saiu, e nada voltou"],
] as const

export const SIGNAL_SPEEDS = [
  ["Vácuo e ar", "300.000 km/s. É o caso do rádio e do satélite"],
  ["Fibra", "Cerca de 200.000 km/s. No vidro, a luz anda mais devagar"],
  ["Cabo de cobre", "Cerca de 200.000 km/s, conforme o cabo"],
] as const

export const PING_FLOORS = [
  ["Mesma sala, 10 m", "0,1 µs"],
  ["100 km de fibra", "1 ms"],
  ["1.000 km de fibra", "10 ms"],
  ["10.000 km de fibra", "100 ms"],
  ["Satélite a 36 mil km", "Cerca de 480 ms"],
] as const

export const SENDING_TIMES = [
  ["56 kb/s", "214 ms"],
  ["1 Mb/s", "12 ms"],
  ["100 Mb/s", "0,12 ms"],
  ["1 Gb/s", "0,012 ms"],
] as const

export const FILTER_ADVICE = [
  ["3, código 4", "Deixar entrar. Sem ele, conexões travam com pacotes grandes"],
  ["Outros do tipo 3", "Deixar entrar os que respondem ao que saiu. Eles evitam esperas inúteis"],
  ["11", "Deixar entrar, se alguém precisa do traceroute"],
  ["0", "Deixar entrar, para que o ping de dentro para fora funcione"],
  ["8", "Limitar ou bloquear. Só este é um pedido que vem de fora"],
  ["5", "Bloquear. Um redirecionamento falso desviaria o tráfego"],
] as const

export const TOO_BIG_STEPS = [
  ["1", "O servidor envia pacotes grandes, com o aviso de não dividir"],
  ["2", "Um roteador não consegue passá-los adiante e os descarta"],
  ["3", "Ele responde com o tipo 3, código 4, e o tamanho que cabe"],
  ["4", "O servidor passa a usar esse tamanho"],
] as const

export const INITIAL_TTLS = [
  ["Linux e macOS", "64"],
  ["Windows", "128"],
  ["Máximo", "255, porque o campo tem 8 bits"],
] as const
