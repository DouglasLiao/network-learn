import { sharedLesson, type Stop } from "@/content/lessons"

export const EMAIL_STOPS: readonly Stop[] = [
  {
    id: "email-inicio",
    name: "Início",
    title: "A mensagem que sabe esperar",
    body: "Você manda um e-mail, e o celular da Bia está desligado. Mesmo assim, ele chega: dois servidores guardam a mensagem até o próximo passo ser possível. Role para acompanhar.",
    headers: ["eth", "ip", "tcp"],
    color: "ink",
  },
  {
    id: "email-aplicacao",
    name: "Aplicação",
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
    name: "Transporte",
    title: "Uma conexão por trecho",
    body: "O TCP liga o seu computador ao seu servidor. Outra conexão, separada, liga os dois servidores pela porta 25. Se ela cai no meio, nada se perde: a mensagem continua na fila, e o servidor tenta de novo mais tarde.",
    headers: ["tcp"],
    color: "layer-transport",
    explore: sharedLesson("transporte", "/email/transporte"),
  },
  {
    id: "email-rede",
    name: "Rede",
    title: "Os roteadores não guardam cartas",
    body: "Entre os dois servidores, a mensagem viaja em pacotes comuns. Um roteador repassa cada pacote em instantes ou o descarta. Quem guarda a mensagem por horas ou dias é o servidor, lá na camada de aplicação.",
    headers: ["ip", "tcp"],
    color: "layer-network",
    explore: sharedLesson("rede", "/email/rede"),
  },
  {
    id: "email-seguranca",
    name: "Segurança",
    title: "Qualquer um assina como quiser",
    body: "O SMTP aceita o remetente que lhe disserem. Por isso, o servidor da Bia confere no DNS quem pode enviar em nome do seu domínio e se a assinatura bate. O que não passa vira spam ou nem entra.",
    headers: ["eth", "ip", "tcp"],
    color: "layer-security",
    explore: sharedLesson("seguranca", "/email/seguranca"),
  },
  {
    id: "email-destino",
    name: "Destino",
    title: "A caixa espera pela dona",
    body: "O SMTP só empurra, e termina no servidor da Bia. Quando ela liga o celular, outro protocolo, o IMAP, busca o que chegou. A mensagem continua no servidor, por isso aparece também no computador dela.",
    headers: ["eth", "ip", "tcp"],
    payload: "IMAP",
    color: "layer-destination",
    explore: sharedLesson("destino", "/email/destino"),
  },
]
