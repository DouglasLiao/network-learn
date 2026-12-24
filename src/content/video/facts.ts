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
  ["HTTP/1.1", "A conexão continua aberta. A norma deixa enfileirar pedidos, mas os navegadores fazem um de cada vez"],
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

export const COPY_STEPS = [
  ["1. Pergunta", "Sua TV pede ao resolvedor o endereço do servidor de vídeo"],
  ["2. Desvio", "O DNS do site devolve um nome da CDN, em vez de um endereço"],
  ["3. Escolha", "O DNS da CDN responde com o endereço de um servidor"],
  ["4. Pedido", "Sua TV abre a conexão com ele e pede o filme por HTTP"],
] as const

export const CHOICE_CLUES = [
  ["Distância", "Um mapa diz em que lugar do mundo fica cada endereço IP"],
  ["Medições", "A CDN mede atrasos de tempos em tempos, porque o mais perto no mapa nem sempre é o mais rápido"],
  ["Carga", "Um servidor cheio não recebe mais gente"],
  ["Custo", "Alguns caminhos entre provedores saem mais caros que outros"],
] as const

export const COPY_NUMBERS = [
  ["Sua cidade", "10 ms de ida e volta"],
  ["Outra cidade", "50 ms"],
  ["Outro país", "200 ms"],
  ["Origem", "300 ms de você, e 120 ms do servidor no outro país"],
  ["Espaço", "Dois filmes em cada servidor"],
] as const

export const VISIBLE_FACTS = [
  ["Escondido", "O endereço da página, o nome do filme, a imagem e o som"],
  ["À vista", "Os endereços IP, a hora e quantos bytes passam"],
  ["Quase sempre à vista", "O nome do servidor, enviado na abertura do TLS"],
] as const

export const PADDING_PLACES = [
  ["TLS 1.3", "Cada registro aceita zeros no fim, cifrados com o resto. A norma não diz quanto encher"],
  ["Aplicação", "O servidor pode completar cada parte antes de enviar"],
] as const

export const PADDING_COSTS = [
  ["Nenhum", "0% a mais"],
  ["0,5 MB", "10% a mais"],
  ["1 MB", "21% a mais"],
  ["2 MB", "35% a mais"],
  ["Todas com 4 MB", "71% a mais"],
] as const

export const FRAME_FACTS = [
  ["I", "Uma imagem completa, comprimida sozinha. Não depende de nenhuma outra"],
  ["P", "Só o que mudou desde o I ou P anterior"],
  ["B", "Construído com o I ou P anterior e o seguinte"],
] as const

export const FRAME_SIZES = [
  ["I", "60 kB"],
  ["P", "20 kB"],
  ["B", "8 kB"],
  ["Ritmo", "24 quadros por segundo"],
] as const
