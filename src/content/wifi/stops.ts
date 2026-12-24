import type { Stop } from "@/content/lessons"

/** In the order in which things happen, which here goes from the bottom up. */
export const WIFI_STOPS: readonly Stop[] = [
  {
    id: "wifi-inicio",
    layer: "inicio",
    title: "Antes do primeiro clique",
    body: "Você escolhe a rede, digita a senha e pronto. Nesse intervalo, seu computador achou um rádio, provou que sabe a senha sem dizê-la e pediu um endereço que ainda não tinha. Role para acompanhar.",
    headers: ["eth"],
    payload: "password",
    color: "ink",
  },
  {
    id: "wifi-fisica",
    layer: "fisica",
    title: "O ar é de todos",
    body: "Não há cabo até o seu computador. O roteador espalha ondas de rádio e anuncia a rede umas dez vezes por segundo. Tudo por perto ouve, inclusive quem não devia. Distância, paredes e vizinhos decidem a velocidade.",
    headers: ["eth"],
    payload: "beacon",
    color: "layer-physical",
    explore: {
      href: "/wifi/fisica",
      tagline: "Ande pela casa e descubra o que derruba a velocidade.",
      missions: [
        {
          id: "wifi-longe",
          goal: "Ache um lugar em que 2,4 GHz vence 5 GHz",
          hint: "Escolha 2,4 GHz e afaste-se. Cada parede cobra mais da faixa mais alta.",
        },
        {
          id: "wifi-perto",
          goal: "Passe de 550 Mb/s com uma parede no caminho",
          hint: "Só o canal mais largo chega lá. Fique logo depois da primeira parede.",
        },
        {
          id: "wifi-canal",
          goal: "Divida o canal, sofra ruído e escape do vizinho",
          hint: "Em 2,4 GHz e sem sair do lugar, use o canal 6, um colado nele e um bem longe.",
        },
      ],
    },
  },
  {
    id: "wifi-enlace",
    layer: "enlace",
    title: "Achar, apresentar-se e provar",
    body: "O computador procura a rede, se apresenta e entra para a lista do roteador. Depois, quatro mensagens provam que os dois sabem a mesma senha e criam uma chave nova. Ainda não existe endereço IP.",
    headers: ["eth"],
    payload: "management",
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
    layer: "seguranca",
    title: "A senha nunca vai pelo ar",
    body: "Cada lado calcula a chave sozinho e manda só uma prova. Mas quem gravou tudo pode descobrir a senha depois. No WPA2, isso abre a gravação antiga. No WPA3, não. E uma rede falsa pode ter o mesmo nome.",
    headers: ["eth"],
    payload: "key",
    color: "layer-security",
    explore: {
      href: "/wifi/seguranca",
      tagline: "Veja o que uma gravação antiga e uma rede falsa revelam.",
      missions: [
        {
          id: "wifi-gravacao",
          goal: "Veja uma gravação antiga se abrir no WPA2",
          hint: "Use a rede com Eva gravando a sua entrada. Depois, conte a senha a ela.",
        },
        {
          id: "wifi-sigilo",
          goal: "Conte a senha a Eva sem abrir a gravação",
          hint: "Ela precisa ter gravado tudo, até a sua entrada. Troque só a proteção da rede.",
        },
        {
          id: "wifi-gemea",
          goal: "Caia na rede gêmea e recuse o banco falso",
          hint: "Em Rede gêmea, abra o site com HTTPS com Eva fingindo ser ele. Leia o aviso.",
        },
      ],
    },
  },
  {
    id: "wifi-rede",
    layer: "rede",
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
    layer: "destino",
    title: "Pronto para o primeiro clique",
    body: "Com enlace, chave, endereço, saída e DNS, a rede some de vista e a internet aparece. A primeira pergunta costuma ser ao DNS. Se uma dessas peças falta, o sinal continua cheio, e nada abre.",
    headers: ["eth", "ip", "tcp"],
    payload: "dns",
    color: "layer-destination",
    explore: {
      href: "/wifi/destino",
      tagline: "Conectado, sem internet: ache o defeito.",
      missions: [
        {
          id: "wifi-prova",
          goal: "Ache um defeito com provas",
          hint: "Teste de perto para longe. Só acuse quando sobrar um suspeito.",
        },
        {
          id: "wifi-dois-testes",
          goal: "Prove um defeito com no máximo dois testes",
          hint: "Comece por um teste do meio do caminho, como o ping para fora ou o nome.",
        },
        {
          id: "wifi-tres-defeitos",
          goal: "Prove três defeitos diferentes",
          hint: "Resolvido um, peça outro defeito. Cada um deixa uma marca própria nos testes.",
        },
      ],
    },
  },
]
