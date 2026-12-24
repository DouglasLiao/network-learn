import type { Stop } from "@/content/lessons"

export const EMAIL_STOPS: readonly Stop[] = [
  {
    id: "email-inicio",
    layer: "inicio",
    title: "A mensagem que sabe esperar",
    body: "Você manda um e-mail, e o celular da Bia está desligado. Mesmo assim, ele chega: dois servidores guardam a mensagem até o próximo passo ser possível. Role para acompanhar.",
    headers: ["eth", "ip", "tcp"],
    color: "ink",
  },
  {
    id: "email-aplicacao",
    layer: "aplicacao",
    title: "Uma conversa entre servidores",
    body: "Seu programa entrega a mensagem ao seu servidor, que a põe numa fila. Ele pergunta ao DNS quem recebe os e-mails da Bia e conversa com esse servidor em SMTP: linhas de texto, respondidas com números.",
    headers: [],
    color: "layer-application",
    explore: {
      href: "/email/aplicacao",
      tagline: "Mande mensagens, derrube o servidor e veja a fila trabalhar.",
      missions: [
        {
          id: "email-entrega",
          goal: "Entregue uma mensagem à Bia",
          hint: "Envie para o endereço certo, com o servidor dela no ar.",
        },
        {
          id: "email-fila",
          goal: "Faça uma mensagem esperar e chegar depois",
          hint: "Derrube o servidor da Bia e envie. Depois, religue-o e deixe o tempo passar.",
        },
        {
          id: "email-devolucao",
          goal: "Receba uma mensagem de volta",
          hint: "Erre o endereço. Ou deixe o servidor da Bia fora do ar por cinco dias.",
        },
      ],
    },
  },
  {
    id: "email-transporte",
    layer: "transporte",
    title: "Uma conexão por trecho",
    body: "O TCP liga o seu computador ao seu servidor. Outra conexão, separada, liga os dois servidores pela porta 25. Se ela cai no meio, nada se perde: quem envia guarda a mensagem até ouvir que o outro a tem.",
    headers: ["tcp"],
    color: "layer-transport",
    explore: {
      href: "/email/transporte",
      tagline: "Corte a conexão e veja quem ainda tem a mensagem.",
      missions: [
        {
          id: "email-corte-cedo",
          goal: "Corte cedo e entregue uma cópia só",
          hint: "Corte antes do ponto final. Depois, siga até o fim.",
        },
        {
          id: "email-duplicada",
          goal: "Faça a mensagem chegar duas vezes",
          hint: "Há um só instante para isso: logo depois do ponto final, antes do 250.",
        },
        {
          id: "email-corte-tardio",
          goal: "Corte sem repetir nem atrasar nada",
          hint: "Recomece e espere o 250. Falta só a despedida.",
        },
      ],
    },
  },
  {
    id: "email-rede",
    layer: "rede",
    title: "Os roteadores não guardam cartas",
    body: "O DNS diz que servidores recebem pelo domínio da Bia e em que ordem tentar. Até lá, a mensagem viaja em pacotes comuns. Sem saída, um roteador descarta o pacote; quem guarda a mensagem por dias é o servidor.",
    headers: ["ip", "tcp"],
    color: "layer-network",
    explore: {
      href: "/email/rede",
      tagline: "Mude os registros MX e siga a mensagem.",
      missions: [
        {
          id: "email-reserva",
          goal: "Entregue pelo segundo da lista",
          hint: "Derrube o correio1, ou corte o cabo da loja, e envie.",
        },
        {
          id: "email-empate",
          goal: "Divida entre dois servidores no ar",
          hint: "Dê a mesma prioridade aos dois e envie várias.",
        },
        {
          id: "email-sem-mx",
          goal: "Entregue sem nenhum MX",
          hint: "Apague os registros MX e envie. Resta o endereço do próprio domínio.",
        },
      ],
    },
  },
  {
    id: "email-seguranca",
    layer: "seguranca",
    title: "Qualquer um assina como quiser",
    body: "O SMTP aceita o remetente que lhe disserem. Por isso, o servidor da Bia confere no DNS quem pode enviar pelo seu domínio e se a assinatura bate. O que não passa pode virar spam ou nem entrar.",
    headers: ["eth", "ip", "tcp"],
    color: "layer-security",
    explore: {
      href: "/email/seguranca",
      tagline: "Forje um remetente e veja que provas o denunciam.",
      missions: [
        {
          id: "email-falsa-barrada",
          goal: "Barre uma falsa que passa no SPF",
          hint: "Ponha caza.example só no envelope da Eva, e uma política que recuse.",
        },
        {
          id: "email-encaminhada",
          goal: "Entregue uma que o SPF reprova",
          hint: "Encaminhe uma mensagem da Ana. A assinatura a salva.",
        },
        {
          id: "email-honesta-barrada",
          goal: "Veja uma honesta ser barrada",
          hint: "Quebre as duas provas da Ana, com uma política firme.",
        },
      ],
    },
  },
  {
    id: "email-destino",
    layer: "destino",
    title: "A caixa espera pela dona",
    body: "O SMTP só empurra, e termina no servidor da Bia. Quando ela liga o celular, outro protocolo, o IMAP, busca o que chegou. A mensagem continua no servidor, por isso aparece também no computador dela.",
    headers: ["eth", "ip", "tcp"],
    payload: "imap",
    color: "layer-destination",
    explore: {
      href: "/email/destino",
      tagline: "Leia, arquive e apague em duas telas, com IMAP e com POP3.",
      missions: [
        {
          id: "email-duas-telas",
          goal: "Leia num aparelho e veja lida no outro",
          hint: "No IMAP, use o envelope aberto ao lado da mensagem.",
        },
        {
          id: "email-sem-rede",
          goal: "Mude algo sem rede e sincronize",
          hint: "Ainda no IMAP, desligue a rede de um aparelho, mude uma mensagem e religue.",
        },
        {
          id: "email-sumiu",
          goal: "Faça uma faltar num dos aparelhos",
          hint: "No POP3 que baixa e apaga, busque num aparelho e depois no outro.",
        },
      ],
    },
  },
]
