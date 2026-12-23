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

export type Mission = { id: string, goal: string, hint: string }

export type Stop = {
  id: StopId
  /** Short name used in navigation. */
  name: string
  title: string
  body: string
  /** Headers wrapped around the application data at this point. */
  headers: readonly HeaderId[]
  color: ColorToken
  /** Full lesson page, for the lessons that already have one. */
  explore?: {
    href: `/licoes/${"aplicacao" | "transporte" | "rede" | "enlace" | "fisica" | "seguranca" | "destino"}`
    missions: readonly Mission[]
  }
}

export const INTRO: Stop = {
  id: "inicio",
  name: "Início",
  title: "O que acontece depois do clique",
  body: "Você abre uma página e ela aparece. Nesse intervalo, seus dados foram embrulhados, roteados, convertidos em sinal e desembrulhados do outro lado. Role para acompanhar o pacote.",
  headers: ["eth", "ip", "tcp"],
  color: "ink",
}

/** Lesson order follows Kurose & Ross (top-down); depth follows Forouzan. */
export const LESSONS: readonly Stop[] = [
  {
    id: "aplicacao",
    name: "Aplicação",
    title: "O navegador escreve um pedido",
    body: "Primeiro o DNS traduz o nome do site em um endereço IP. Depois o navegador monta uma requisição HTTP: um texto que diz qual recurso quer e de qual servidor. Ainda não há nada sobre como chegar lá.",
    headers: [],
    color: "layer-application",
    explore: {
      href: "/licoes/aplicacao",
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
    name: "Transporte",
    title: "O TCP promete entregar tudo, em ordem",
    body: "O TCP numera os bytes, espera confirmações e reenvia o que se perder. A conversa é de ponta a ponta: os roteadores do caminho apenas repassam. As portas dizem a qual programa os dados pertencem.",
    headers: ["tcp"],
    color: "layer-transport",
    explore: {
      href: "/licoes/transporte",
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
    name: "Rede",
    title: "Cada roteador escolhe só o próximo salto",
    body: "O cabeçalho IP leva os endereços de origem e destino. Cada roteador consulta sua tabela e decide para qual vizinho repassar. Nenhum deles precisa conhecer o caminho inteiro.",
    headers: ["ip", "tcp"],
    color: "layer-network",
    explore: {
      href: "/licoes/rede",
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
    name: "Enlace",
    title: "O quadro só vale até o próximo vizinho",
    body: "Para cruzar cada enlace, o datagrama viaja dentro de um quadro novo. Aqui o switch lê o endereço MAC de destino e envia o quadro só pela porta certa. O CRC no final denuncia bits corrompidos.",
    headers: ["eth", "ip", "tcp"],
    color: "layer-link",
    explore: {
      href: "/licoes/enlace",
      missions: [
        {
          id: "enlace-porta-unica",
          goal: "Faça um quadro sair por uma só porta",
          hint: "O switch só conhece quem já enviou alguma coisa. Faça o destino falar primeiro.",
        },
        {
          id: "enlace-corrompido",
          goal: "Faça o switch descartar um quadro",
          hint: "Troque um bit em “Ruído no cabo” e envie.",
        },
        {
          id: "enlace-despercebido",
          goal: "Engane o CRC com um quadro estragado",
          hint: "Troque os bits seguindo o desenho do gerador, 10011.",
        },
      ],
    },
  },
  {
    id: "fisica",
    name: "Física",
    title: "No cabo, tudo vira sinal",
    body: "O meio não entende endereços nem protocolos. Ele carrega variações de tensão, luz ou ondas de rádio que representam bits. Ruído e atenuação limitam a distância e a velocidade.",
    headers: ["eth", "ip", "tcp"],
    color: "layer-physical",
    explore: {
      href: "/licoes/fisica",
      missions: [
        {
          id: "fisica-limite",
          goal: "Passe do limite de Shannon",
          hint: "Estique o cabo ou aumente o ruído até a taxa usada ficar maior que o limite.",
        },
        {
          id: "fisica-niveis",
          goal: "Acerte três envios com quatro níveis",
          hint: "Seguidos e sem erro. Níveis próximos pedem pouco ruído.",
        },
        {
          id: "fisica-distancia",
          goal: "Acerte três envios a 200 m",
          hint: "Com ruído de 0,10 V ou mais. O sinal precisa ser refeito no caminho.",
        },
      ],
    },
  },
  {
    id: "seguranca",
    name: "Segurança",
    title: "Nem todo pacote pode passar",
    body: "O firewall compara cada pacote com suas regras e descarta o que não foi permitido. Já o TLS cifra os dados da aplicação: quem está no caminho vê os endereços, mas não lê o conteúdo.",
    headers: ["eth", "ip", "tcp"],
    color: "layer-security",
    explore: {
      href: "/licoes/seguranca",
      missions: [
        {
          id: "seguranca-ordem",
          goal: "Faça a ordem anular uma regra",
          hint: "A regra 1 permite tudo. Acrescente um bloqueio embaixo dela.",
        },
        {
          id: "seguranca-espiao",
          goal: "Esconda do espião a senha do login",
          hint: "Ligue o HTTPS no site e deixe a porta 443 passar.",
        },
        {
          id: "seguranca-politica",
          goal: "Acerte sete decisões seguidas",
          hint: "Libere só o site, o SSH do administrador e a saída da empresa. As respostas pedem memória.",
        },
      ],
    },
  },
  {
    id: "destino",
    name: "Destino",
    title: "O servidor desembrulha e responde",
    body: "Cada camada remove o cabeçalho que lhe cabe, até sobrar o pedido original. O servidor processa, monta a resposta e tudo recomeça no sentido contrário.",
    headers: [],
    color: "layer-destination",
    explore: {
      href: "/licoes/destino",
      missions: [
        {
          id: "destino-entrega",
          goal: "Abra um pacote bom até o pedido",
          hint: "Compare as duas colunas. Se tudo confere, abra a camada.",
        },
        {
          id: "destino-camadas",
          goal: "Ache um defeito em cada camada",
          hint: "Recuse o pacote pelo campo que não confere. São quatro camadas.",
        },
        {
          id: "destino-sequencia",
          goal: "Acerte cinco pacotes seguidos",
          hint: "Só um campo está errado. Confira todos antes de abrir.",
        },
      ],
    },
  },
]

export const STOPS: readonly Stop[] = [INTRO, ...LESSONS]
