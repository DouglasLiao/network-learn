import type { Stop } from "@/content/lessons"

export const VPN_STOPS: readonly Stop[] = [
  {
    id: "vpn-inicio",
    layer: "inicio",
    title: "Um pacote dentro de outro",
    body: "Você está num café e precisa de um servidor que só existe na rede da empresa. A VPN fecha seu pacote dentro de outro, cifrado, e o manda até a porta dela. Role para acompanhar.",
    headers: ["eth", "ip", "tcp"],
    color: "ink",
  },
  {
    id: "vpn-aplicacao",
    layer: "aplicacao",
    title: "Os programas não notam nada",
    body: "O navegador pede a página como sempre. O que muda é quem traduz os nomes: o DNS da empresa conhece endereços que o público não conhece. Se a pergunta escapa do túnel, o café fica sabendo que site você procurou.",
    headers: [],
    color: "layer-application",
    explore: {
      href: "/vpn/aplicacao",
      tagline: "Escolha quem traduz os nomes e veja quem fica sabendo.",
      missions: [
        {
          id: "vpn-dois-enderecos",
          goal: "Receba dois endereços para o mesmo nome",
          hint: "Abra o www da empresa duas vezes. Troque só quem traduz.",
        },
        {
          id: "vpn-vazamento",
          goal: "Vaze um nome com tudo na VPN",
          hint: "Ponha todo o tráfego no túnel, mas pergunte ao DNS do café.",
        },
        {
          id: "vpn-dividido",
          goal: "Abra a intranet sem o café saber, e o jornal sem a empresa saber",
          hint: "Com os mesmos ajustes nas duas visitas. Um só DNS não resolve.",
        },
      ],
    },
  },
  {
    id: "vpn-transporte",
    layer: "transporte",
    title: "Um TCP dentro do outro",
    body: "O TCP liga seu computador ao servidor interno e não vê o túnel no meio. Em geral o túnel vai sobre UDP, que não reenvia nada. Se ele também for TCP, os dois tentam consertar a mesma perda, e um atrapalha o outro.",
    headers: ["tcp"],
    color: "layer-transport",
    explore: {
      href: "/vpn/transporte",
      tagline: "Baixe pelos dois túneis e veja o que cada perda causa.",
      missions: [
        {
          id: "vpn-empate",
          goal: "Faça os dois túneis quase empatarem",
          hint: "Sem perdas, baixe sobre UDP e depois sobre TCP.",
        },
        {
          id: "vpn-em-dobro",
          goal: "Faça 10% dos arquivos passar duas vezes pelo túnel",
          hint: "Sobre TCP, com perdas e quatro downloads. São 48 partes.",
        },
        {
          id: "vpn-colapso",
          goal: "Faça o túnel sobre TCP levar o dobro do tempo",
          hint: "Compare os dois com quatro downloads e a mesma perda, de 2% ou mais.",
        },
      ],
    },
  },
  {
    id: "vpn-rede",
    layer: "rede",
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
    layer: "seguranca",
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
    layer: "destino",
    title: "O túnel acaba na porta",
    body: "O gateway confere, decifra e entrega o pacote original. Daí até o servidor, a VPN não protege mais nada: quem está dentro da empresa pode ver. Por isso o HTTPS continua valendo a pena.",
    headers: ["ip", "tcp"],
    color: "layer-destination",
    explore: {
      href: "/vpn/destino",
      tagline: "Seja o gateway: abra, confira e decida quem entra.",
      missions: [
        {
          id: "vpn-entrega",
          goal: "Abra o embrulho e entregue um pacote bom",
          hint: "O SPI do pacote aponta o acordo certo. Use a chave dele.",
        },
        {
          id: "vpn-intruso",
          goal: "Barre um pacote cifrado com uma chave legítima",
          hint: "Abra e compare os endereços de dentro com os do acordo.",
        },
        {
          id: "vpn-ultimo-trecho",
          goal: "Esconda do colega o que ele já leu",
          hint: "Entregue um pacote com HTTP. Depois, outro com HTTPS.",
        },
      ],
    },
  },
]
