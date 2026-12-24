import type { Stop } from "@/content/lessons"

export const PING_STOPS: readonly Stop[] = [
  {
    id: "ping-inicio",
    layer: "inicio",
    title: "Tem alguém aí?",
    body: "O ping pergunta a um computador se ele responde e mede quanto a resposta demora. É a primeira ferramenta de quem procura um defeito na rede. Role para acompanhar a pergunta e a resposta.",
    headers: ["eth", "ip"],
    color: "ink",
  },
  {
    id: "ping-pilha",
    layer: "pilha",
    title: "Duas camadas ficam de fora",
    body: "O ping não usa TCP nem UDP, então não há porta nem conexão. Também não há um servidor de ping do outro lado. O pedido é uma mensagem ICMP, que o sistema operacional coloca direto dentro de um pacote IP.",
    headers: [],
    color: "layer-application",
  },
  {
    id: "ping-rede",
    layer: "rede",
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
    layer: "enlace",
    title: "Antes do ping, uma pergunta",
    body: "O ping traz um IP, mas o quadro Ethernet precisa de um endereço MAC. O computador pergunta a todos da rede quem tem aquele IP, por ARP, e só o dono responde. Sem resposta, o ping nem sai.",
    headers: ["eth", "ip"],
    color: "layer-link",
    explore: {
      href: "/ping/enlace",
      tagline: "Descubra de quem é o MAC antes de o ping sair.",
      missions: [
        {
          id: "ping-arp-lembranca",
          goal: "Dê um ping num vizinho sem precisar do ARP",
          hint: "A resposta do ARP fica guardada. Repita o ping na TV ou no celular em menos de um minuto.",
        },
        {
          id: "ping-arp-roteador",
          goal: "Alcance dois sites com uma só pergunta ARP",
          hint: "Pingue os dois endereços de fora, um depois do outro, e veja de quem é o MAC na tabela.",
        },
        {
          id: "ping-arp-desligada",
          goal: "Receba duas mensagens diferentes da mesma TV desligada",
          hint: "Pingue a TV, desligue-a e pingue outra vez. Depois espere a tabela esquecer e repita.",
        },
      ],
    },
  },
  {
    id: "ping-fisica",
    layer: "fisica",
    title: "Os bits não sabem o que carregam",
    body: "No cabo, um ping e um vídeo são o mesmo tipo de sinal. O tempo do ping soma a saída dos bits, que depende da taxa, e a viagem, que depende da distância: na fibra, cada 1.000 km somam cerca de 10 ms.",
    headers: ["eth", "ip"],
    color: "layer-physical",
    explore: {
      href: "/ping/fisica",
      tagline: "Mude a distância, a taxa e o caminho, e veja o que pesa.",
      missions: [
        {
          id: "ping-tempo-taxa",
          goal: "Aumente a taxa 10 vezes e quase não mude o ping",
          hint: "Em 1.000 km de fibra, compare 10 Mb/s com 100 Mb/s. Troque só a taxa.",
        },
        {
          id: "ping-tempo-saida",
          goal: "Ache um ping em que os bits demoram mais a sair que a viajar",
          hint: "Junte uma taxa baixa e um pacote grande, ou deixe o servidor bem perto.",
        },
        {
          id: "ping-tempo-continente",
          goal: "Vá a outro continente, a 10.000 km, e volte em menos de 90 ms",
          hint: "Pela fibra não dá, com nenhuma taxa. Procure um caminho em que o sinal ande mais depressa.",
        },
      ],
    },
  },
  {
    id: "ping-seguranca",
    layer: "seguranca",
    title: "Silêncio não quer dizer fora do ar",
    body: "Muitos firewalls descartam o ICMP para não revelar quais computadores existem. O site abre, mas o ping não volta. Bloquear tudo cobra um preço: as mensagens de erro da rede também se perdem.",
    headers: ["eth", "ip"],
    color: "layer-security",
    explore: {
      href: "/ping/seguranca",
      tagline: "Filtre o ICMP e descubra o que quebra junto.",
      missions: [
        {
          id: "ping-filtro-trava",
          goal: "Faça uma página abrir e travar",
          hint: "Bloqueie o aviso de pacote grande e teste a página pesada.",
        },
        {
          id: "ping-filtro-limite",
          goal: "Segure uma inundação sem calar o servidor",
          hint: "Entre permitir e bloquear o pedido de eco, há um meio-termo.",
        },
        {
          id: "ping-filtro-equilibrio",
          goal: "Esconda a rede sem quebrar a página nem o traceroute",
          hint: "Com as mesmas regras, passe em três testes: varredura, página pesada e traceroute.",
        },
      ],
    },
  },
  {
    id: "ping-destino",
    layer: "destino",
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
