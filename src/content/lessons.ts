import type { ColorToken } from "@/constants/colors"

/** Protocol headers in the order they appear on the wire, outermost first. */
export const HEADERS = [
  { id: "eth", label: "Ethernet", color: "layer-link" },
  { id: "ip", label: "IP", color: "layer-network" },
  { id: "tcp", label: "TCP", color: "layer-transport" },
] as const satisfies readonly { id: string, label: string, color: ColorToken }[]

export type HeaderId = (typeof HEADERS)[number]["id"]

export type StopId =
  | "inicio"
  | "aplicacao"
  | "transporte"
  | "rede"
  | "enlace"
  | "fisica"
  | "seguranca"
  | "destino"
  // The pages of two journeys may be in the document at once, one of them hidden, so ids never repeat.
  | "ping-inicio"
  | "ping-pilha"
  | "ping-rede"
  | "ping-enlace"
  | "ping-fisica"
  | "ping-seguranca"
  | "ping-destino"
  | "wifi-inicio"
  | "wifi-fisica"
  | "wifi-enlace"
  | "wifi-seguranca"
  | "wifi-rede"
  | "wifi-destino"
  | "email-inicio"
  | "email-aplicacao"
  | "email-transporte"
  | "email-rede"
  | "email-seguranca"
  | "email-destino"
  | "voz-inicio"
  | "voz-aplicacao"
  | "voz-transporte"
  | "voz-rede"
  | "voz-seguranca"
  | "voz-destino"
  | "video-inicio"
  | "video-aplicacao"
  | "video-transporte"
  | "video-rede"
  | "video-seguranca"
  | "video-destino"
  | "vpn-inicio"
  | "vpn-aplicacao"
  | "vpn-transporte"
  | "vpn-rede"
  | "vpn-seguranca"
  | "vpn-destino"

/** Position of a stop in the path of the message. Its name comes from `common.layers`. */
export type LayerId = "inicio" | "pilha" | LessonSlug

/** What the headers carry. Its name comes from `common.payloads`. */
export type PayloadId =
  | "http" | "icmp" | "dhcp" | "dns" | "smtp" | "imap" | "rtp" | "sip"
  | "password" | "beacon" | "management" | "key" | "data"

/** Layers that depend on having an address and a connection already. */
type UpperSlug = "aplicacao" | "transporte"
type LessonSlug = "aplicacao" | "transporte" | "rede" | "enlace" | "fisica" | "seguranca" | "destino"

export type Mission = { id: string, goal: string, hint: string }

export type Stop = {
  id: StopId
  layer: LayerId
  title: string
  body: string
  /** Headers wrapped around the application data at this point. */
  headers: readonly HeaderId[]
  /** What the headers carry, when it is not the usual of the journey. */
  payload?: PayloadId
  color: ColorToken
  /** Full lesson page, for the lessons that already have one. */
  explore?: {
    href:
      | `/licoes/${LessonSlug}`
      | `/${"ping" | "wifi"}/${Exclude<LessonSlug, UpperSlug>}`
      | `/${"email" | "voz" | "video" | "vpn"}/${Exclude<LessonSlug, "enlace" | "fisica">}`
    /** What to do there, in one line beside the title. */
    tagline: string
    missions: readonly Mission[]
  }
}

export const INTRO: Stop = {
  id: "inicio",
  layer: "inicio",
  title: "O que acontece depois do clique",
  body: "Você abre uma página e ela aparece. Nesse intervalo, seus dados foram embrulhados, roteados, convertidos em sinal e desembrulhados do outro lado. Role para acompanhar o pacote.",
  headers: ["eth", "ip", "tcp"],
  color: "ink",
}

/** Lesson order follows Kurose & Ross (top-down); depth follows Forouzan. */
export const LESSONS: readonly Stop[] = [
  {
    id: "aplicacao",
    layer: "aplicacao",
    title: "O navegador escreve um pedido",
    body: "Primeiro o DNS traduz o nome do site em um endereço IP. Depois o navegador monta uma requisição HTTP: um texto que diz qual recurso quer e de qual servidor. Ainda não há nada sobre como chegar lá.",
    headers: [],
    color: "layer-application",
    explore: {
      href: "/licoes/aplicacao",
      tagline: "Abra uma página e siga cada mensagem.",
      missions: [
        {
          id: "aplicacao-atalho",
          goal: "Abra uma página sem consultar a raiz",
          hint: "O resolvedor guarda o que aprende. Visite dois endereços parecidos.",
        },
        {
          id: "aplicacao-copia",
          goal: "Receba uma resposta 304",
          hint: "O navegador guarda o que já baixou. Abra o mesmo endereço outra vez.",
        },
        {
          id: "aplicacao-vencido",
          goal: "Faça o resolvedor renovar um endereço vencido",
          hint: "Endereços valem 5 minutos. Deixe o tempo passar e volte ao mesmo site.",
        },
      ],
    },
  },
  {
    id: "transporte",
    layer: "transporte",
    title: "O TCP promete entregar tudo, em ordem",
    body: "O TCP numera os bytes, espera confirmações e reenvia o que se perder. A conversa é de ponta a ponta: os roteadores do caminho apenas repassam. As portas dizem a qual programa os dados pertencem.",
    headers: ["tcp"],
    color: "layer-transport",
    explore: {
      href: "/licoes/transporte",
      tagline: "Abra a conexão, perca segmentos e veja o TCP reagir.",
      missions: [
        {
          id: "tcp-aperto-de-mao",
          goal: "Abra a conexão, uma mensagem por vez",
          hint: "São três: SYN, SYN-ACK e ACK. Use o botão amarelo.",
        },
        {
          id: "tcp-retransmissao-rapida",
          goal: "Faça a janela cair pela metade",
          hint: "Perca um segmento quando houver pelo menos quatro em trânsito.",
        },
        {
          id: "tcp-timeout",
          goal: "Force um timeout derrubando a rede",
          hint: "Derrube a rede, espere o timeout e religue. A janela recomeça em 1.",
        },
      ],
    },
  },
  {
    id: "rede",
    layer: "rede",
    title: "Cada roteador escolhe só o próximo salto",
    body: "O cabeçalho IP leva os endereços de origem e destino. Cada roteador consulta sua tabela e decide para qual vizinho repassar. Nenhum deles precisa conhecer o caminho inteiro.",
    headers: ["ip", "tcp"],
    color: "layer-network",
    explore: {
      href: "/licoes/rede",
      tagline: "Mude os enlaces e veja a rota se refazer.",
      missions: [
        {
          id: "rede-desvio",
          goal: "Ache outra rota de menor custo, sem derrubar nada",
          hint: "Em estado de enlace, encareça um enlace da rota ou barateie um desvio.",
        },
        {
          id: "rede-vetor",
          goal: "Refaça a rota por vetor de distâncias",
          hint: "Troque o algoritmo e avance as rodadas até a tabela parar de mudar.",
        },
        {
          id: "rede-ttl",
          goal: "Prenda um pacote num laço até o TTL zerar",
          hint: "Ainda em vetor de distâncias, derrube os dois enlaces de G e siga um pacote.",
        },
      ],
    },
  },
  {
    id: "enlace",
    layer: "enlace",
    title: "O quadro só vale até o próximo vizinho",
    body: "Para cruzar cada enlace, o datagrama viaja dentro de um quadro novo. Aqui o switch lê o endereço MAC de destino e envia o quadro só pela porta certa. O CRC no final denuncia bits corrompidos.",
    headers: ["eth", "ip", "tcp"],
    color: "layer-link",
    explore: {
      href: "/licoes/enlace",
      tagline: "Envie quadros, veja o switch aprender e cause colisões.",
      missions: [
        {
          id: "enlace-tabela",
          goal: "Faça o switch aprender onde está cada MAC",
          hint: "Ele só anota quem envia. Todos os quatro precisam falar.",
        },
        {
          id: "enlace-corrompido",
          goal: "Troque um bit e veja o CRC denunciar",
          hint: "Troque um bit em “Ruído no cabo” e envie o quadro.",
        },
        {
          id: "enlace-colisao",
          goal: "Cause uma colisão e espere os dois quadros chegarem",
          hint: "No cabo compartilhado, force a colisão e veja o sorteio do recuo.",
        },
      ],
    },
  },
  {
    id: "fisica",
    layer: "fisica",
    title: "No cabo, tudo vira sinal",
    body: "O meio não entende endereços nem protocolos. Ele carrega variações de tensão, luz ou ondas de rádio que representam bits. Ruído e atenuação limitam a distância e a velocidade.",
    headers: ["eth", "ip", "tcp"],
    color: "layer-physical",
    explore: {
      href: "/licoes/fisica",
      tagline: "Estique o cabo e veja até onde o sinal resiste.",
      missions: [
        {
          id: "fisica-nyquist",
          goal: "Estrague um sinal com poucas amostras e recupere",
          hint: "Em Amostragem, desça até duas por ciclo ou menos. Depois suba de novo.",
        },
        {
          id: "fisica-limite",
          goal: "Passe do limite de Shannon no cabo",
          hint: "Estique o cabo ou aumente o ruído até a taxa usada ficar maior que o limite.",
        },
        {
          id: "fisica-codigos",
          goal: "Ache um cabo em que o NRZ erra e o Manchester acerta",
          hint: "Tente 140 m. Envie em NRZ até errar e troque só o código, até três acertos seguidos.",
        },
      ],
    },
  },
  {
    id: "seguranca",
    layer: "seguranca",
    title: "Nem todo pacote pode passar",
    body: "O firewall compara cada pacote com suas regras e descarta o que não foi permitido. Já o TLS cifra os dados da aplicação: quem está no caminho vê os endereços, mas não lê o conteúdo.",
    headers: ["eth", "ip", "tcp"],
    color: "layer-security",
    explore: {
      href: "/licoes/seguranca",
      tagline: "Barre ataques no firewall e esconda mensagens de Eva.",
      missions: [
        {
          id: "seguranca-porta",
          goal: "Barre um ataque com uma regra de porta",
          hint: "Bloqueie a porta 22 ou a 5432. A regra nova entra no fim: suba-a acima da que permite tudo.",
        },
        {
          id: "seguranca-cesar",
          goal: "Quebre a cifra de César por força bruta",
          hint: "Em Cifras, cifre e intercepte. Eva testa as 25 chaves. Escolha a que faz sentido.",
        },
        {
          id: "seguranca-chave-publica",
          goal: "Mande um segredo que só Bob consegue ler",
          hint: "Use a chave pública de Bob, deixe Eva interceptar e decifre.",
        },
      ],
    },
  },
  {
    id: "destino",
    layer: "destino",
    title: "O servidor desembrulha e responde",
    body: "Cada camada remove o cabeçalho que lhe cabe, até sobrar o pedido original. O servidor processa, monta a resposta e tudo recomeça no sentido contrário.",
    headers: [],
    color: "layer-destination",
    explore: {
      href: "/licoes/destino",
      tagline: "Abra o pacote e monte o caminho do clique à página.",
      missions: [
        {
          id: "destino-entrega",
          goal: "Abra um pacote bom até o HTTP",
          hint: "Compare as duas colunas. Se tudo confere, abra a camada.",
        },
        {
          id: "destino-ordem",
          goal: "Monte a linha do tempo do clique",
          hint: "Em Linha do tempo, ponha as seis etapas em ordem. Cada uma depende da anterior.",
        },
        {
          id: "destino-metade",
          goal: "Corte o tempo total pela metade",
          hint: "Com a linha montada, veja o que pode já estar pronto, e a que distância fica o servidor.",
        },
      ],
    },
  },
]

export const STOPS: readonly Stop[] = [INTRO, ...LESSONS]
