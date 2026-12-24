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
  ["DMARC", "Exige que uma das duas valha para o domínio do From, e diz o que fazer se não valer"],
] as const

export const MAIL_LIMITS = [
  ["Linha", "Até 998 caracteres, mais o fim de linha"],
  ["Primeira nova tentativa", "Depois de pelo menos 30 minutos, na recomendação"],
  ["Desistência", "Depois de 4 a 5 dias"],
  ["Anexos em Base64", "Cada 3 bytes viram 4: um terço a mais"],
] as const

/* ---- One connection for each stretch ---- */

export const TWO_YESES = [
  ["ACK do TCP", "Os bytes chegaram ao outro computador. Nada diz sobre o que o programa fez com eles"],
  ["250 do SMTP", "O programa guardou a mensagem e responde por ela daqui em diante"],
] as const

export const CUT_MOMENTS = [
  ["Antes do ponto final", "Quem envia responde. O outro lado joga fora o pedaço"],
  ["Entre o ponto e o 250", "Os dois têm cópia, e a mensagem chega repetida"],
  ["Depois do 250", "Quem recebeu responde. Nada se repete"],
] as const

export const RELAY_NUMBERS = [
  ["2 minutos", "Espera mínima sugerida pelo 354, depois do DATA"],
  ["3 minutos", "Espera por parte enviada da mensagem"],
  ["10 minutos", "Espera pelo 250, depois do ponto final. É longa para evitar cópias"],
  ["5 minutos", "Quanto quem recebe espera pelo próximo comando"],
  ["30 minutos", "Pausa mínima antes de tentar de novo"],
] as const

/* ---- From the name to the server ---- */

export const MAIL_RECORDS = [
  ["MX", "Servidor que recebe as mensagens do domínio, com a prioridade dele"],
  ["A e AAAA", "Endereço IPv4 e IPv6 de um nome. O MX aponta para um nome, nunca para um IP"],
  ["MX 0 .", "MX nulo: o domínio avisa que não recebe mensagens"],
] as const

export const MX_RULES = [
  ["Ordem", "Do menor número para o maior"],
  ["Empate", "Sorteio, para dividir a carga"],
  ["Sem resposta", "Passa ao próximo. Se acabarem, a mensagem fica na fila"],
  ["Nenhum MX", "Vale o endereço do próprio domínio"],
  ["Há MX, mas nenhum atende", "O endereço do domínio não é tentado"],
] as const

export const WHO_KEEPS = [
  ["Roteador", "Guarda um pacote por instantes. Sem saída, descarta"],
  ["Servidor de e-mail", "Guarda a mensagem inteira em disco, por dias"],
] as const

export const ROUTE_NUMBERS = [
  ["0 a 65535", "Prioridades possíveis num MX. O menor número ganha"],
  ["2", "Endereços que um servidor deve tentar, no mínimo, se houver"],
  ["25", "Porta em que os servidores do MX atendem"],
] as const

/* ---- Who wrote it ---- */

export const PROOFS = [
  ["SPF", "O IP de quem entrega está na lista do domínio do envelope?"],
  ["DKIM", "A assinatura vale, com a chave pública do domínio que assina?"],
  ["DMARC", "Uma das duas passou, e para o mesmo domínio do From?"],
] as const

export const IDENTITY_RECORDS = [
  ["casa.example", "TXT \"v=spf1 ip4:192.0.2.25 -all\""],
  ["s1._domainkey.casa.example", "TXT \"v=DKIM1; p=…\", com a chave pública"],
  ["_dmarc.casa.example", "TXT \"v=DMARC1; p=reject\""],
] as const

export const WHAT_BREAKS = [
  ["Encaminhar", "Muda o IP de quem entrega. O SPF falha, o DKIM continua valendo"],
  ["Mudar o texto", "O resumo assinado não bate mais. O DKIM falha, o SPF continua valendo"],
  ["As duas coisas", "É o que muitas listas de discussão fazem. Nada sobra para o DMARC"],
] as const

export const DMARC_POLICIES = [
  ["none", "Não muda nada. O dono só quer receber relatórios"],
  ["quarantine", "Tratar como suspeita. Em geral, vai para o spam"],
  ["reject", "Recusar"],
] as const

/* ---- Two screens ---- */

export const IMAP_COMMANDS = [
  ["UID FETCH", "Traz mensagens, partes delas ou só as marcas"],
  ["UID STORE", "Muda marcas, como \\Seen (lida) e \\Deleted (a apagar)"],
  ["UID EXPUNGE", "Apaga de vez as que têm a marca \\Deleted"],
  ["UID MOVE", "Leva para outra pasta do servidor"],
  ["IDLE", "Fica à escuta: o servidor avisa quando algo muda"],
] as const

export const POP_COMMANDS = [
  ["UIDL", "Código fixo de cada mensagem, para saber quais já foram baixadas"],
  ["RETR", "Baixa uma mensagem inteira"],
  ["DELE", "Marca para apagar"],
  ["QUIT", "Termina. Só agora o servidor apaga as marcadas"],
] as const

export const ACCESS_COMPARISON = [
  ["Onde a caixa mora", "IMAP: no servidor. POP3: em cada aparelho"],
  ["Lidas e pastas", "IMAP: iguais em todas as telas. POP3: cada tela tem as suas"],
  ["Aparelho perdido", "IMAP: nada se perde. POP3 que apaga: as mensagens vão junto"],
  ["Espaço no servidor", "IMAP: cresce sempre. POP3 que apaga: quase nada"],
] as const

export const ACCESS_PORTS = [
  ["993", "IMAP com TLS desde o início"],
  ["143", "IMAP que passa a cifrar com STARTTLS"],
  ["995", "POP3 com TLS desde o início"],
  ["110", "POP3 que passa a cifrar com STLS"],
] as const
