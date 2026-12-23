import { sharedLesson, type Stop } from "@/content/lessons"

export const VIDEO_STOPS: readonly Stop[] = [
  {
    id: "video-inicio",
    name: "Início",
    title: "O filme chega em pedaços",
    body: "Um filme na internet não é um arquivo só. São centenas de partes de poucos segundos, cada uma pronta em várias qualidades. Sua TV pede uma de cada vez, um pouco antes de precisar dela. Role para acompanhar.",
    headers: ["eth", "ip", "tcp"],
    color: "ink",
  },
  {
    id: "video-aplicacao",
    name: "Aplicação",
    title: "Quem assiste é quem escolhe",
    body: "O servidor só entrega arquivos por HTTP. Quem decide é o tocador: ele lê a lista das partes, mede a rede a cada download e pede a próxima na melhor qualidade que chega a tempo. É a ideia do DASH.",
    headers: [],
    color: "layer-application",
    explore: {
      href: "/video/aplicacao",
      tagline: "Mude a rede durante o vídeo e veja a qualidade se adaptar.",
      missions: [
        {
          id: "video-trava",
          goal: "Faça o vídeo travar",
          hint: "Fixe uma qualidade que peça mais do que a rede dá.",
        },
        {
          id: "video-adapta",
          goal: "Atravesse uma queda da rede sem travar",
          hint: "Em Automática, baixe a rede para 2 Mb/s no meio, suba de novo e chegue ao fim.",
        },
        {
          id: "video-pulo",
          goal: "Jogue fora 20 s de vídeo já baixado",
          hint: "Espere a reserva encher e pule adiante.",
        },
      ],
    },
  },
  {
    id: "video-transporte",
    name: "Transporte",
    title: "Reenviar vale a pena",
    body: "Aqui, ao contrário da ligação, há segundos de folga: o TCP reenvia o que se perde e a imagem não falha. O custo é outro. Cada conexão nova começa devagar, e cada pedido espera uma ida e volta.",
    headers: ["tcp"],
    color: "layer-transport",
    explore: {
      href: "/video/transporte",
      tagline: "Baixe o mesmo vídeo de várias formas e compare os tempos.",
      missions: [
        {
          id: "video-desperdicio",
          goal: "Use menos da metade da rede",
          hint: "Junte tudo o que atrasa: servidor longe, partes curtas e uma conexão nova para cada uma.",
        },
        {
          id: "video-perto",
          goal: "Corte o tempo pela metade sem mudar os pedidos",
          hint: "Repita um download lento com o servidor mais perto. O resto fica igual.",
        },
        {
          id: "video-longe",
          goal: "Use 80% da rede com o servidor além do oceano",
          hint: "Se não dá para encurtar a viagem, viaje menos vezes.",
        },
      ],
    },
  },
  {
    id: "video-rede",
    name: "Rede",
    title: "O filme já está perto de você",
    body: "Atravessar o mundo a cada pedido seria lento e caro. Por isso o filme é copiado antes para servidores em muitas cidades, a CDN. Em geral, é o DNS que responde com o endereço de uma cópia próxima.",
    headers: ["ip", "tcp"],
    color: "layer-network",
    explore: sharedLesson("rede", "/video/rede"),
  },
  {
    id: "video-seguranca",
    name: "Segurança",
    title: "Cifrado, mas não invisível",
    body: "Com HTTPS, seu provedor não vê a que filme você assiste. Vê o endereço do servidor, a hora e o tamanho de cada parte. Já houve estudos que reconheceram o filme só por essa sequência de tamanhos.",
    headers: ["eth", "ip", "tcp"],
    color: "layer-security",
    explore: sharedLesson("seguranca", "/video/seguranca"),
  },
  {
    id: "video-destino",
    name: "Destino",
    title: "A reserva que esconde a rede",
    body: "A TV guarda alguns segundos de vídeo antes de mostrar. Enquanto houver reserva, a rede pode falhar sem ninguém notar. Se ela acaba, a imagem congela. Se você pula adiante, ela vai para o lixo.",
    headers: [],
    color: "layer-destination",
    explore: sharedLesson("destino", "/video/destino"),
  },
]
