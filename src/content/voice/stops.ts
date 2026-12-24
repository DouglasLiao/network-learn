import type { Stop } from "@/content/lessons"

export const VOICE_STOPS: readonly Stop[] = [
  {
    id: "voz-inicio",
    layer: "inicio",
    title: "Melhor perder que atrasar",
    body: "Numa ligação pela internet, sua voz é cortada em pedaços e enviada na hora. Se um se perde, ninguém o manda de novo: quando chegasse, a conversa já estaria em outra frase. Role para acompanhar.",
    headers: ["eth", "ip", "tcp"],
    color: "ink",
  },
  {
    id: "voz-aplicacao",
    layer: "aplicacao",
    title: "Primeiro, fazer tocar",
    body: "O SIP encontra o Beto e faz o telefone dele tocar. Seu convite passa por um servidor, que sabe onde ele está agora. Quando ele atende, os dois já combinaram o formato do som e para onde mandá-lo.",
    headers: [],
    payload: "sip",
    color: "layer-application",
    explore: {
      href: "/voz/aplicacao",
      tagline: "Ligue para o Beto, atenda, recuse e siga cada mensagem.",
      missions: [
        {
          id: "voz-atender",
          goal: "Complete uma ligação",
          hint: "Ligue e, quando tocar, atenda pelo Beto.",
        },
        {
          id: "voz-mudou",
          goal: "Fale com o Beto em dois lugares",
          hint: "Desligue, mude o telefone dele de lugar e ligue de novo para o mesmo nome.",
        },
        {
          id: "voz-formato",
          goal: "Faça a ligação falhar por falta de formato",
          hint: "Escolha para o Beto um telefone que não conheça Opus nem G.711.",
        },
      ],
    },
  },
  {
    id: "voz-transporte",
    layer: "transporte",
    title: "Sem volta para buscar",
    body: "A voz vai por UDP, em geral um pacote a cada 20 ms. O RTP põe em cada um um número e a hora do som. Com isso, quem recebe nota as faltas e toca tudo no ritmo certo, mas não pede nada de volta.",
    headers: ["tcp"],
    color: "layer-transport",
    explore: {
      href: "/voz/transporte",
      tagline: "Ajuste perda, variação e espera, e veja quanto da fala se salva.",
      missions: [
        {
          id: "voz-limpa",
          goal: "Consiga uma ligação boa com 40 ms ou mais de variação",
          hint: "No modo RTP, sem cópia, aumente a espera até os atrasados chegarem a tempo.",
        },
        {
          id: "voz-copia",
          goal: "Ouça 97% da fala com 10% de perda ou mais",
          hint: "Use o modo com cópia. A cópia viaja no pacote seguinte e pede um pouco mais de espera.",
        },
        {
          id: "voz-tcp",
          goal: "Veja o reenvio estragar a conversa",
          hint: "No modo do TCP, ponha 5% de perda ou mais, com pouca espera. Menos de 90% da fala deve chegar a tempo.",
        },
      ],
    },
  },
  {
    id: "voz-rede",
    layer: "rede",
    title: "Cada pacote no seu tempo",
    body: "Os pacotes saem no mesmo ritmo, mas esperam nas filas dos roteadores, atrás de downloads e vídeos. Cada um acha uma fila de outro tamanho e chega fora do compasso: é o jitter. O IP não promete prazo nenhum.",
    headers: ["ip", "tcp"],
    color: "layer-network",
    explore: {
      href: "/voz/rede",
      tagline: "Ponha voz e download na mesma saída e decida quem passa primeiro.",
      missions: [
        {
          id: "voz-rede-variacao",
          goal: "Faça o download espalhar sua voz em 40 ms ou mais",
          hint: "Na fila única, escolha um enlace mais lento e toque.",
        },
        {
          id: "voz-rede-prioridade",
          goal: "Dê prioridade à sua voz e faça-a esperar mais de 20 ms",
          hint: "Com uma só ligação. Quem começou a sair não para: ache o enlace em que 1500 bytes demoram mais.",
        },
        {
          id: "voz-rede-metade",
          goal: "Ache quando meio a meio não basta para a voz",
          hint: "Cada ligação pede 80 kb/s. Faça a soma passar da metade do enlace, até perder 5% da voz.",
        },
      ],
    },
  },
  {
    id: "voz-seguranca",
    layer: "seguranca",
    title: "Quem mais está na linha?",
    body: "Sem cifra, quem está no caminho grava os pacotes e ouve a conversa. O SRTP cifra o som de cada um. Há outro obstáculo: muitos firewalls barram o que chega sem convite, e a voz do outro lado pode não entrar.",
    headers: ["eth", "ip", "tcp"],
    color: "layer-security",
    explore: {
      href: "/voz/seguranca",
      tagline: "Abra caminho pelos roteadores e veja o que um espião escuta.",
      missions: [
        {
          id: "voz-seguranca-caminho",
          goal: "Façam-se ouvir nos dois sentidos, sem repasse",
          hint: "Ligue com o endereço visto pelo STUN. O primeiro pacote é barrado, mas abre a porta: insista.",
        },
        {
          id: "voz-seguranca-repasse",
          goal: "Ache a rede em que o STUN falha e resolva",
          hint: "Com o NAT exigente do Beto, tente falar dos dois lados. Depois, troque o endereço pelo do repasse.",
        },
        {
          id: "voz-seguranca-ritmo",
          goal: "Descubra uma frase cifrada só pelo tamanho",
          hint: "Em Quem escuta, use SRTP com taxa variável. Cada sílaba é um morro na faixa dos tamanhos.",
        },
      ],
    },
  },
  {
    id: "voz-destino",
    layer: "destino",
    title: "Esperar um pouco para soar bem",
    body: "O telefone do Beto guarda os pacotes por um instante, para dar tempo aos atrasados. Pouca espera corta a fala; muita faz um interromper o outro. Ele mede a rede o tempo todo e acerta a espera nas pausas, sem ninguém notar.",
    headers: [],
    color: "layer-destination",
    explore: {
      href: "/voz/destino",
      tagline: "Deixe a espera seguir a rede e disfarce os pedaços que faltam.",
      missions: [
        {
          id: "voz-destino-fixa",
          goal: "Com espera fixa, ouça 90% da fala numa rede que piora e melhora",
          hint: "Aumente a espera até cobrir a tempestade. Repare na demora média.",
        },
        {
          id: "voz-destino-adaptada",
          goal: "Ouça os mesmos 90% com até 220 ms de demora média",
          hint: "Nenhuma espera fixa consegue. Use a adaptada, com 4 desvios e memória média ou curta.",
        },
        {
          id: "voz-destino-disfarce",
          goal: "Disfarce a perda espalhada e veja a em sequência aparecer",
          hint: "Duas ligações com o som anterior repetido, uma para cada tipo de perda. A rede calma ajuda a ver.",
        },
      ],
    },
  },
]
