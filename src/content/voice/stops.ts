import { sharedLesson, type Stop } from "@/content/lessons"

export const VOICE_STOPS: readonly Stop[] = [
  {
    id: "voz-inicio",
    name: "Início",
    title: "Melhor perder que atrasar",
    body: "Numa ligação pela internet, sua voz é cortada em pedaços e enviada na hora. Se um se perde, ninguém o manda de novo: quando chegasse, a conversa já estaria em outra frase. Role para acompanhar.",
    headers: ["eth", "ip", "tcp"],
    color: "ink",
  },
  {
    id: "voz-aplicacao",
    name: "Aplicação",
    title: "Primeiro, fazer tocar",
    body: "O SIP encontra o Beto e faz o telefone dele tocar. Seu convite passa por um servidor, que sabe onde ele está agora. Quando ele atende, os dois já combinaram o formato do som e para onde mandá-lo.",
    headers: [],
    payload: "SIP",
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
    name: "Transporte",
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
    name: "Rede",
    title: "Cada pacote no seu tempo",
    body: "Os pacotes saem no mesmo ritmo, mas esperam em filas diferentes pelo caminho e chegam espaçados de outro jeito. Essa variação, o jitter, incomoda tanto quanto a perda. O IP não promete prazo nenhum.",
    headers: ["ip", "tcp"],
    color: "layer-network",
    explore: sharedLesson("rede", "/voz/rede"),
  },
  {
    id: "voz-seguranca",
    name: "Segurança",
    title: "Quem mais está na linha?",
    body: "Sem cifra, quem está no caminho grava os pacotes e ouve a conversa. O SRTP cifra o som de cada um. Há outro obstáculo: muitos firewalls barram o que chega sem convite, e a voz do outro lado pode não entrar.",
    headers: ["eth", "ip", "tcp"],
    color: "layer-security",
    explore: sharedLesson("seguranca", "/voz/seguranca"),
  },
  {
    id: "voz-destino",
    name: "Destino",
    title: "Esperar um pouco para soar bem",
    body: "O telefone do Beto guarda os pacotes por um instante antes de tocar, para dar tempo aos atrasados. Pouca espera corta a fala; muita faz um interromper o outro. Até 150 ms no total, quase ninguém percebe.",
    headers: [],
    color: "layer-destination",
    explore: sharedLesson("destino", "/voz/destino"),
  },
]
