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
