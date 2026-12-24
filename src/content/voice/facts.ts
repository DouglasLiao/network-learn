import type { HeaderField } from "@/components/lesson/HeaderDiagram"

export const SIP_METHODS = [
  ["REGISTER", "Diz ao servidor em que endereço a pessoa atende agora"],
  ["INVITE", "Convida para uma ligação, com os formatos de som aceitos"],
  ["ACK", "Confirma a resposta final ao convite"],
  ["CANCEL", "Desiste de um convite ainda sem resposta final"],
  ["BYE", "Encerra uma ligação em andamento"],
] as const

export const SIP_CODES = [
  ["1xx", "Em andamento. 100 é \"recebi\", 180 é \"está tocando\""],
  ["200", "Aceito. No convite, quer dizer que atenderam"],
  ["3xx", "Tente em outro endereço"],
  ["4xx", "Não deu. 480 fora do ar, 486 ocupado, 488 formato não aceito"],
  ["6xx", "Não, em lugar nenhum"],
] as const

export const SDP_LINES = [
  ["c=", "Endereço para onde mandar o som"],
  ["m=", "Tipo de mídia, porta e formatos, do preferido ao menos querido"],
  ["a=rtpmap", "Que formato cada número representa"],
] as const

export const SIP_NUMBERS = [
  ["5060", "Porta do SIP, por UDP ou TCP"],
  ["5061", "Porta do SIP com TLS"],
  ["3600 s", "Prazo de um registro, se ninguém pedir outro"],
  ["32 s", "Quanto um convite por UDP insiste sem nenhuma resposta"],
] as const

export const RTP_HEADER: readonly HeaderField[] = [
  { name: "V", bits: 2, text: "Versão do RTP. É sempre 2." },
  { name: "P", bits: 1, text: "Diz se há enchimento no fim do pacote." },
  { name: "X", bits: 1, text: "Diz se há uma extensão depois do cabeçalho." },
  { name: "CC", bits: 4, text: "Quantas fontes foram misturadas neste som, como numa conferência." },
  { name: "M", bits: 1, text: "Marca um ponto importante. Na voz, o começo de uma fala depois do silêncio." },
  { name: "Tipo", bits: 7, text: "Formato do som. 0 é G.711; de 96 em diante, o SIP combina o que cada número quer dizer." },
  { name: "Número de sequência", bits: 16, text: "Cresce 1 por pacote. É como quem recebe nota as faltas e desfaz trocas de ordem." },
  {
    name: "Carimbo de tempo",
    bits: 32,
    text: "Hora da primeira amostra, contada em amostras. No G.711, cresce 160 a cada 20 ms. Diz quando tocar, mesmo depois de um silêncio sem pacotes.",
  },
  { name: "Fonte (SSRC)", bits: 32, text: "Número sorteado que identifica quem produz o som. Separa as vozes de uma mesma chamada." },
]

export const VOICE_FORMATS = [
  ["G.711", "64 kb/s. É o som do telefone fixo, sem compressão além da escala"],
  ["G.729", "8 kb/s. Som de telefone, comprimido"],
  ["Opus", "6 a 510 kb/s. Vai da voz à música e pode levar cópia do pacote anterior"],
] as const

export const LOSS_REPAIRS = [
  ["Cópia (FEC)", "Uma versão mais simples do som viaja também no pacote seguinte"],
  ["Intercalação", "Pedaços vizinhos vão em pacotes diferentes, e a falha se espalha"],
  ["Ocultação", "Quem recebe repete ou estica o som anterior"],
] as const

export const VOICE_NUMBERS = [
  ["20 ms", "Som em cada pacote, no caso mais comum"],
  ["40 bytes", "Cabeçalhos RTP, UDP e IPv4 em cada pacote"],
  ["80 kb/s", "G.711 com esses cabeçalhos"],
  ["150 ms", "Demora que quase ninguém percebe (ITU-T G.114)"],
  ["400 ms", "Limite para uma conversa ainda aceitável"],
] as const

export const QUEUE_RULES = [
  ["Fila única (FIFO)", "Sai quem chegou antes. Voz e download esperam juntos"],
  ["Prioridade", "Sai sempre a voz, se houver. O download fica com o que sobra"],
  ["Fila justa ponderada (WFQ)", "Cada fila tem uma parte garantida do enlace. Sobra de uma vai para a outra"],
] as const

export const PACKET_MARKS = [
  ["DSCP 46 (EF)", "Voz: pouca espera, pouca variação e pouca perda"],
  ["DSCP 0", "O comum: melhor esforço, sem tratamento especial"],
] as const

export const QUEUE_NUMBERS = [
  ["23,4 ms", "1500 bytes saindo a 512 kb/s"],
  ["12 ms", "1500 bytes saindo a 1 Mb/s"],
  ["1,2 ms", "1500 bytes saindo a 10 Mb/s"],
  ["1,6 ms", "Um pacote de voz G.711, com 200 bytes, a 1 Mb/s"],
  ["480 ms", "40 pacotes de 1500 bytes à frente, a 1 Mb/s"],
] as const

export const NAT_KINDS = [
  ["Comum", "O telefone sai sempre pela mesma porta. O endereço visto pelo STUN serve para todos"],
  ["Exigente", "Uma porta para cada destino. Muita gente ainda o chama de NAT simétrico"],
] as const

export const PATH_TOOLS = [
  ["STUN", "Um servidor de fora diz com que endereço e porta o seu pedido chegou"],
  ["TURN", "Um servidor recebe a voz de um e repassa ao outro. É o último recurso"],
  ["ICE", "Junta todos os endereços possíveis dos dois lados, testa os pares e fica com o melhor"],
] as const

export const SRTP_VIEW = [
  ["À vista", "Endereços, portas, número, hora, fonte e tamanho"],
  ["Cifrado", "O som. O padrão é o AES em modo contador, que não muda o tamanho"],
  ["Protegido", "Cabeçalho e som. O selo denuncia qualquer alteração"],
] as const

export const SECURITY_NUMBERS = [
  ["3478", "Porta do STUN e do TURN"],
  ["20 bytes", "Pergunta STUN mais simples"],
  ["10 bytes", "Selo que o SRTP põe em cada pacote, no padrão"],
  ["5 min", "Tempo recomendado para o NAT guardar uma porta UDP sem uso. O mínimo são 2 min"],
] as const

export const PLAYOUT_TERMS = [
  ["t", "Hora em que o pacote foi falado, no carimbo do RTP"],
  ["r", "Hora em que ele chegou. O atraso é r − t"],
  ["d", "Média móvel do atraso"],
  ["v", "Média móvel do desvio: quanto cada atraso fugiu de d"],
  ["u", "Peso do pacote mais novo nas médias. É a memória do simulador"],
  ["K", "Quantos desvios de margem"],
] as const

export const HIDING_WAYS = [
  ["Repetir", "Toca de novo o pedaço anterior. Simples, e funciona bem"],
  ["Interpolar", "Calcula o pedaço pelo som de antes e de depois. Um pouco melhor, mais trabalhoso"],
] as const

export const PLAYOUT_NUMBERS = [
  ["u = 0,01", "Exemplo de peso no Kurose. No simulador, é a memória longa"],
  ["K = 4", "Exemplo de margem no Kurose"],
  ["150 ms", "Demora que quase ninguém percebe"],
  ["5 a 100 ms", "Duração de um fonema. Falta desse tamanho já é difícil de disfarçar"],
  ["15%", "Perda até onde o disfarce costuma dar conta"],
] as const
