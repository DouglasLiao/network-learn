import type { Stop } from "@/content/lessons"

export const VIDEO_STOPS: readonly Stop[] = [
  {
    id: "video-inicio",
    layer: "inicio",
    title: "O filme chega em pedaços",
    body: "Um filme na internet não é um arquivo só. São centenas de partes de poucos segundos, cada uma pronta em várias qualidades. Sua TV pede uma de cada vez, um pouco antes de precisar dela. Role para acompanhar.",
    headers: ["eth", "ip", "tcp"],
    color: "ink",
  },
  {
    id: "video-aplicacao",
    layer: "aplicacao",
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
    layer: "transporte",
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
    layer: "rede",
    title: "O filme já está perto de você",
    body: "Atravessar o mundo a cada pedido seria lento e caro. Por isso uma CDN guarda cópias do filme em servidores de muitas cidades. Em geral, é o DNS que responde com o endereço de um servidor próximo.",
    headers: ["ip", "tcp"],
    color: "layer-network",
    explore: {
      href: "/video/rede",
      tagline: "Peça filmes a uma CDN e descubra de onde cada um vem.",
      missions: [
        {
          id: "video-rede-copia",
          goal: "Receba um filme sem incomodar a origem",
          hint: "Na primeira vez, o servidor busca o filme e guarda uma cópia. Peça de novo.",
        },
        {
          id: "video-rede-descarte",
          goal: "Traga de volta um filme que foi descartado",
          hint: "Cada servidor guarda dois filmes. Peça três diferentes e volte ao primeiro.",
        },
        {
          id: "video-rede-longe",
          goal: "Seja atendido longe com um servidor mais perto livre",
          hint: "A CDN não vê você. Vê o resolvedor que perguntou.",
        },
      ],
    },
  },
  {
    id: "video-seguranca",
    layer: "seguranca",
    title: "Cifrado, mas não invisível",
    body: "Com HTTPS, seu provedor não vê a que filme você assiste. Vê o endereço do servidor, a hora e o tamanho de cada parte. Já houve estudos que reconheceram o filme só por essa sequência de tamanhos.",
    headers: ["eth", "ip", "tcp"],
    color: "layer-security",
    explore: {
      href: "/video/seguranca",
      tagline: "Reconheça um filme cifrado pelos tamanhos. Depois, esconda-o.",
      missions: [
        {
          id: "video-tamanhos-filme",
          goal: "Reconheça um filme sem enchimento",
          hint: "Observe, compare com cada filme do catálogo e só acuse quando um único servir.",
        },
        {
          id: "video-tamanhos-enchimento",
          goal: "Reconheça um filme apesar do enchimento",
          hint: "Tente múltiplos de 1 MB. Pode ser preciso ver mais partes.",
        },
        {
          id: "video-tamanhos-iguais",
          goal: "Deixe quem observa em dúvida até o fim",
          hint: "Só tamanhos todos iguais não dizem nada. Veja quanto custa.",
        },
      ],
    },
  },
  {
    id: "video-destino",
    layer: "destino",
    title: "Da reserva saem as imagens",
    body: "A reserva cobre as falhas da rede, e dela a TV tira cada imagem. Poucos quadros vêm inteiros. Os outros só dizem o que mudou, e não abrem sem os vizinhos. Assim o vídeo encolhe, mas um erro se espalha.",
    headers: [],
    color: "layer-destination",
    explore: {
      href: "/video/destino",
      tagline: "Abra o vídeo quadro por quadro e veja quem depende de quem.",
      missions: [
        {
          id: "video-quadros-ordem",
          goal: "Abra um grupo inteiro que tenha quadros B",
          hint: "Comece pelo I. Um B só abre depois do I ou P de cada lado.",
        },
        {
          id: "video-quadros-pulo",
          goal: "Pule para o quadro 20 abrindo no máximo 5",
          hint: "Recomece e parta do I mais próximo antes dele. Abra só o necessário.",
        },
        {
          id: "video-quadros-estrago",
          goal: "Estrague 12 imagens com um só quadro, e só uma com outro",
          hint: "Em Estragar, compare um I com um B.",
        },
      ],
    },
  },
]
