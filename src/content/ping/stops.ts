import { LESSONS, type Stop, type StopId } from "@/content/lessons"

/** The simulator of the default journey, for the layers where a ping changes nothing. */
function sharedLesson(id: StopId, href: NonNullable<Stop["explore"]>["href"]) {
  const explore = LESSONS.find((lesson) => lesson.id === id)?.explore
  return explore && { ...explore, href }
}

export const PING_STOPS: readonly Stop[] = [
  {
    id: "ping-inicio",
    name: "Início",
    title: "Tem alguém aí?",
    body: "O ping pergunta a um computador se ele responde e mede quanto a resposta demora. É a primeira ferramenta de quem procura um defeito na rede. Role para acompanhar a pergunta e a resposta.",
    headers: ["eth", "ip"],
    color: "ink",
  },
  {
    id: "ping-pilha",
    name: "Pilha",
    title: "Duas camadas ficam de fora",
    body: "O ping não usa TCP nem UDP, então não há porta nem conexão. Também não há um servidor de ping do outro lado. O pedido é uma mensagem ICMP, que o sistema operacional coloca direto dentro de um pacote IP.",
    headers: [],
    color: "layer-application",
  },
  {
    id: "ping-rede",
    name: "Rede",
    title: "O ICMP é a voz da própria rede",
    body: "O campo Protocolo do IP leva o número 1, que quer dizer ICMP. Os roteadores repassam o ping como qualquer pacote. Se o TTL zera ou falta caminho, eles respondem no lugar do destino, também em ICMP.",
    headers: ["ip"],
    color: "layer-network",
    explore: {
      href: "/ping/rede",
      tagline: "Dê um ping, limite o TTL e descubra quem está no caminho.",
      missions: [
        {
          id: "ping-ttl",
          goal: "Faça um roteador responder",
          hint: "Em Ping, baixe o TTL até o pedido morrer antes do servidor.",
        },
        {
          id: "ping-rota",
          goal: "Descubra o caminho até a loja",
          hint: "Em Traceroute, trace a rota até o fim. Um dos roteadores não vai se apresentar.",
        },
        {
          id: "ping-calado",
          goal: "Ache um servidor no ar que ignora o ping",
          hint: "Em Ping, troque o alvo. Se ele não responder, teste a porta 443.",
        },
      ],
    },
  },
  {
    id: "ping-enlace",
    name: "Enlace",
    title: "Para o switch, é um quadro qualquer",
    body: "O quadro Ethernet leva o ping como levaria uma página. O switch só olha os endereços MAC e nem sabe que há um ICMP lá dentro. O simulador é o mesmo da outra jornada.",
    headers: ["eth", "ip"],
    color: "layer-link",
    explore: sharedLesson("enlace", "/ping/enlace"),
  },
  {
    id: "ping-fisica",
    name: "Física",
    title: "Os bits não sabem o que carregam",
    body: "No cabo, um ping e um vídeo são o mesmo tipo de sinal. Mas a distância pesa no resultado: na fibra, cada 1.000 km somam cerca de 10 ms à ida e volta. O simulador é o mesmo da outra jornada.",
    headers: ["eth", "ip"],
    color: "layer-physical",
    explore: sharedLesson("fisica", "/ping/fisica"),
  },
  {
    id: "ping-seguranca",
    name: "Segurança",
    title: "Silêncio não quer dizer fora do ar",
    body: "Muitos firewalls descartam o ICMP para não revelar quais computadores existem. O site abre, mas o ping não volta. Bloquear tudo cobra um preço: as mensagens de erro da rede também se perdem.",
    headers: ["eth", "ip"],
    color: "layer-security",
    explore: sharedLesson("seguranca", "/ping/seguranca"),
  },
  {
    id: "ping-destino",
    name: "Destino",
    title: "Quem responde é o sistema",
    body: "A mensagem para no sistema operacional, sem chegar a programa nenhum. Ele troca os endereços, muda o tipo de 8 para 0, refaz a soma e devolve os mesmos dados. A resposta faz o caminho de volta.",
    headers: [],
    color: "layer-destination",
    explore: {
      href: "/ping/destino",
      tagline: "Monte a resposta do ping, campo por campo.",
      missions: [
        {
          id: "ping-resposta",
          goal: "Monte uma resposta que o ping aceite",
          hint: "Três coisas mudam entre o pedido e a resposta. O resto volta igual.",
        },
        {
          id: "ping-soma",
          goal: "Seja recusado só por causa da soma",
          hint: "Deixe tudo certo, menos o checksum.",
        },
        {
          id: "ping-estranho",
          goal: "Mande uma resposta que ninguém esperava",
          hint: "Troque o identificador e deixe o resto certo.",
        },
      ],
    },
  },
]
