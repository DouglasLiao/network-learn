export const DASH_PIECES = [
  ["MPD", "A lista, em XML: que versões existem e onde está cada parte"],
  ["Representação", "Uma versão do vídeo: resolução, taxa e formato"],
  ["Segmento", "Uma parte de poucos segundos, que é um arquivo comum"],
] as const

export const DASH_CLUES = [
  ["Taxa medida", "Quanto a rede deu nos últimos downloads"],
  ["Reserva", "Quantos segundos já estão guardados"],
  ["Tela", "Não adianta pedir 4K para uma tela pequena"],
] as const

export const DASH_VS_HLS = [
  ["DASH", "Padrão da ISO, com lista em XML"],
  ["HLS", "Criado pela Apple, com lista em texto. A RFC 8216 o descreve"],
] as const

export const VIDEO_RATES = [
  ["360p", "Cerca de 1 Mb/s"],
  ["720p", "Cerca de 3 Mb/s"],
  ["1080p", "Cerca de 5 Mb/s"],
  ["4K", "Cerca de 16 Mb/s"],
] as const

export const HTTP_VERSIONS = [
  ["HTTP/1.0", "Uma conexão por pedido, no uso comum"],
  ["HTTP/1.1", "A conexão continua aberta, com um pedido de cada vez"],
  ["HTTP/2", "Vários pedidos ao mesmo tempo na mesma conexão TCP"],
  ["HTTP/3", "O mesmo sobre QUIC, que usa UDP: uma perda não prende os outros pedidos"],
] as const

export const OPENING_COSTS = [
  ["TCP", "1 ida e volta"],
  ["TLS 1.3", "Mais 1 ida e volta"],
  ["QUIC", "1 ida e volta para os dois juntos"],
  ["Primeira janela", "10 segmentos, cerca de 15 kB"],
] as const

export const CDN_FACTS = [
  ["Cópias", "O conteúdo mais visto é enviado antes, em horas de pouco uso, ou guardado no primeiro pedido"],
  ["Escolha", "O DNS da CDN responde com um servidor próximo e pouco ocupado"],
  ["Dentro do provedor", "Algumas CDNs instalam servidores na rede do próprio provedor de acesso"],
] as const
