export const SMTP_COMMANDS = [
  ["EHLO", "Apresenta quem envia e pergunta que extensões o outro aceita"],
  ["MAIL FROM", "Remetente do envelope, para onde vão as devoluções"],
  ["RCPT TO", "Destinatário do envelope. Repete-se para cada um"],
  ["DATA", "Começa a mensagem, que termina numa linha só com um ponto"],
  ["STARTTLS", "Passa a cifrar a conexão já aberta"],
  ["QUIT", "Encerra"],
] as const

export const SMTP_CODES = [
  ["2xx", "Sim. 250 é o mais comum"],
  ["354", "Continue: pode mandar o texto"],
  ["4xx", "Agora não. Fica na fila, para tentar depois"],
  ["5xx", "Não, e não adianta insistir. Volta para o remetente"],
] as const

export const MAIL_PORTS = [
  ["25", "SMTP entre servidores"],
  ["587 e 465", "Do seu programa ao seu servidor, com senha"],
  ["993", "IMAP com TLS, para ler"],
  ["995", "POP3 com TLS, para baixar"],
] as const

export const SENDER_CHECKS = [
  ["SPF", "Quais servidores podem enviar pelo domínio"],
  ["DKIM", "Assinatura da mensagem, com a chave pública no DNS"],
  ["DMARC", "O que fazer quando as outras duas falham"],
] as const

export const MAIL_LIMITS = [
  ["Linha", "Até 998 caracteres, mais o fim de linha"],
  ["Primeira nova tentativa", "Depois de pelo menos 30 minutos, na recomendação"],
  ["Desistência", "Depois de 4 a 5 dias"],
  ["Anexos em Base64", "Cada 3 bytes viram 4: um terço a mais"],
] as const
