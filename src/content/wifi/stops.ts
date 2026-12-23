import { sharedLesson, type Stop } from "@/content/lessons"

/** In the order in which things happen, which here goes from the bottom up. */
export const WIFI_STOPS: readonly Stop[] = [
  {
    id: "wifi-inicio",
    name: "Início",
    title: "Antes do primeiro clique",
    body: "Você escolhe a rede, digita a senha e pronto. Nesse intervalo, seu computador achou um rádio, provou que sabe a senha sem dizê-la e pediu um endereço que ainda não tinha. Role para acompanhar.",
    headers: ["eth"],
    payload: "Senha?",
    color: "ink",
  },
  {
    id: "wifi-fisica",
    name: "Física",
    title: "O ar é de todos",
    body: "Não há cabo até o seu computador. O roteador espalha ondas de rádio, e tudo o que está por perto ouve, inclusive quem não devia. Cerca de dez vezes por segundo, ele anuncia o nome da rede.",
    headers: ["eth"],
    payload: "Anúncio",
    color: "layer-physical",
    explore: sharedLesson("fisica", "/wifi/fisica"),
  },
  {
    id: "wifi-enlace",
    name: "Enlace",
    title: "Achar, apresentar-se e provar",
    body: "O computador procura a rede, se apresenta e entra para a lista do roteador. Depois, quatro mensagens provam que os dois sabem a mesma senha e criam uma chave nova. Ainda não existe endereço IP.",
    headers: ["eth"],
    payload: "Gestão",
    color: "layer-link",
    explore: {
      href: "/wifi/enlace",
      tagline: "Entre na rede e veja o que quem escuta consegue descobrir.",
      missions: [
        {
          id: "wifi-entrar",
          goal: "Entre na rede com a senha certa",
          hint: "São dez mensagens. A chave só nasce nas quatro últimas.",
        },
        {
          id: "wifi-recusa",
          goal: "Veja quando a senha errada aparece",
          hint: "Mude uma letra na senha digitada e conecte de novo.",
        },
        {
          id: "wifi-lista",
          goal: "Escolha uma senha que Eva não descubra",
          hint: "Conecte e teste a lista de Eva com a senha fraca. Depois, faça o mesmo com a forte.",
        },
      ],
    },
  },
  {
    id: "wifi-seguranca",
    name: "Segurança",
    title: "A senha nunca vai pelo ar",
    body: "Cada lado calcula a chave sozinho e manda só uma prova. Quem escuta não lê os dados, mas pode testar senhas comuns contra essa prova, sem pressa. O WPA3 fecha essa brecha. Cifras e firewall estão no simulador.",
    headers: ["eth"],
    payload: "Chave",
    color: "layer-security",
    explore: sharedLesson("seguranca", "/wifi/seguranca"),
  },
  {
    id: "wifi-rede",
    name: "Rede",
    title: "Sem endereço, só resta gritar",
    body: "Agora há enlace, mas não há IP. O computador pergunta para todos quem distribui endereços, assinando 0.0.0.0. O roteador oferece um, com prazo de validade, e conta quem é a saída e quem é o DNS.",
    headers: ["eth", "ip", "tcp"],
    color: "layer-network",
    explore: {
      href: "/wifi/rede",
      tagline: "Distribua os endereços da casa até eles acabarem.",
      missions: [
        {
          id: "wifi-endereco",
          goal: "Consiga um endereço",
          hint: "Ligue um aparelho e siga as mensagens.",
        },
        {
          id: "wifi-volta",
          goal: "Volte à rede em duas mensagens",
          hint: "Desligue um aparelho e ligue-o de novo antes de o prazo acabar.",
        },
        {
          id: "wifi-esgotado",
          goal: "Esgote os endereços e resolva",
          hint: "Ligue aparelhos demais. Depois, desligue um e espere o prazo dele vencer.",
        },
      ],
    },
  },
  {
    id: "wifi-destino",
    name: "Destino",
    title: "Pronto para o primeiro clique",
    body: "Com enlace, chave, endereço, saída e DNS, a rede some de vista e a internet aparece. A primeira pergunta costuma ser ao DNS. No simulador, monte a linha do tempo que vai do DHCP até a página.",
    headers: ["eth", "ip", "tcp"],
    payload: "DNS",
    color: "layer-destination",
    explore: sharedLesson("destino", "/wifi/destino"),
  },
]
