import { sharedLesson, type Stop } from "@/content/lessons"

export const VPN_STOPS: readonly Stop[] = [
  {
    id: "vpn-inicio",
    name: "Início",
    title: "Um pacote dentro de outro",
    body: "Você está num café e precisa de um servidor que só existe na rede da empresa. A VPN fecha seu pacote dentro de outro, cifrado, e o manda até a porta dela. Role para acompanhar.",
    headers: ["eth", "ip", "tcp"],
    color: "ink",
  },
  {
    id: "vpn-aplicacao",
    name: "Aplicação",
    title: "Os programas não notam nada",
    body: "O navegador pede a página como sempre. O que muda é quem traduz os nomes: o DNS da empresa conhece endereços que o público não conhece. Se a pergunta escapa do túnel, o café fica sabendo que sites você visita.",
    headers: [],
    color: "layer-application",
    explore: sharedLesson("aplicacao", "/vpn/aplicacao"),
  },
  {
    id: "vpn-transporte",
    name: "Transporte",
    title: "A mesma conexão, com menos espaço",
    body: "O TCP liga seu computador ao servidor interno e não vê o túnel no meio. Mas o embrulho ocupa lugar: cada segmento precisa ser um pouco menor, para o pacote de fora ainda caber no enlace.",
    headers: ["tcp"],
    color: "layer-transport",
    explore: sharedLesson("transporte", "/vpn/transporte"),
  },
  {
    id: "vpn-rede",
    name: "Rede",
    title: "Dois endereços de destino",
    body: "O pacote de dentro vai para o servidor interno. O de fora vai só até o gateway da empresa, e é o único que os roteadores leem. Lá o embrulho sai, e o original segue como se tivesse nascido no escritório.",
    headers: ["eth", "ip", "tcp"],
    color: "layer-network",
    explore: {
      href: "/vpn/rede",
      tagline: "Ligue o túnel e compare os endereços por dentro e por fora.",
      missions: [
        {
          id: "vpn-tunel",
          goal: "Alcance o servidor interno",
          hint: "O endereço dele é privado. Mande o pacote pela VPN.",
        },
        {
          id: "vpn-desvio",
          goal: "Fale com a empresa pelo túnel e com o site por fora",
          hint: "Com “Só a empresa” na VPN, envie um pacote para cada destino.",
        },
        {
          id: "vpn-tamanho",
          goal: "Estoure o limite do enlace e faça caber",
          hint: "Pelo túnel, um pacote de 1500 bytes não passa. Diminua e envie de novo.",
        },
      ],
    },
  },
  {
    id: "vpn-seguranca",
    name: "Segurança",
    title: "Cifrar não basta",
    body: "O ESP cifra o pacote original e junta uma conta que denuncia qualquer mudança. Leva também um número: se alguém gravar um pacote e mandar de novo, o gateway percebe a repetição e o descarta.",
    headers: ["eth", "ip", "tcp"],
    color: "layer-security",
    explore: {
      href: "/vpn/seguranca",
      tagline: "Seja Eva: altere, repita e atrase pacotes.",
      missions: [
        {
          id: "vpn-leitura",
          goal: "Leia um pacote que não dá para alterar",
          hint: "O AH assina, mas não esconde. Com ele, mande Eva alterar.",
        },
        {
          id: "vpn-repeticao",
          goal: "Veja uma cópia perfeita ser barrada",
          hint: "Com AH ou ESP, envie um pacote e repita.",
        },
        {
          id: "vpn-janela",
          goal: "Faça um pacote bom chegar velho demais",
          hint: "Com AH ou ESP, Eva segura um, você manda mais 8, e ela solta.",
        },
      ],
    },
  },
  {
    id: "vpn-destino",
    name: "Destino",
    title: "O túnel acaba na porta",
    body: "O gateway confere, decifra e entrega o pacote original. Daí até o servidor, a VPN não protege mais nada: quem está dentro da empresa pode ver. Por isso o HTTPS continua valendo a pena.",
    headers: ["ip", "tcp"],
    color: "layer-destination",
    explore: sharedLesson("destino", "/vpn/destino"),
  },
]
