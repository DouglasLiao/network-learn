# Roteiro de aprofundamento

O que falta para cada simulador chegar ao nível da lição de Aplicação, e as jornadas além de "abrir uma página".
Cada item é feito e revisado por vez. A estrutura comum (cena, missões, abas, controles, painéis) já é compartilhada
por `LessonPage`, `LabLayout` e `LessonStage`.

São sempre três missões por lição. Quando uma nova entra, ela substitui a que ensina algo parecido.

## Lições

| Lição | Já existe | Falta |
|---|---|---|
| Transporte | Janelas, perdas, abertura passo a passo, arquivo, encerramento, UDP nas abas | Pronta |
| Rede | Dijkstra e vetor de distâncias, laço com TTL, traceroute e ICMP, escolha das pontas, fragmentação nas abas | Pronta |
| Enlace | Switch que aprende, CRC com bits trocados, ARP nas abas | Meio compartilhado com CSMA/CD: colisão, sinal de reforço e recuo exponencial; endereços MAC na tabela; contagem de colisões |
| Física | NRZ, Manchester e PAM-4, ruído, distância, limites de Nyquist e Shannon | Controles de banda e de relação sinal-ruído; amostragem com distorção; códigos lado a lado; modulação (ASK, FSK, PSK, QAM) |
| Segurança | Firewall com regras e estado, visão do espião com e sem TLS | Alice, Bob e Eva: chave pública, assinatura, cifra de César por força bruta; hash |
| Destino | Pacote aberto camada por camada, com bytes reais e defeitos | Linha do tempo do clique à resposta (DHCP, ARP, DNS, TCP, TLS, HTTP), com os tempos de cada etapa |

## Missões

As missões mudam junto com a lição, no mesmo passo. Estas são as previstas para as que faltam:

| Lição | Missões |
|---|---|
| Enlace | Causar uma colisão e ver o recuo dobrar; fazer o switch aprender onde está cada MAC; trocar um bit e ver o CRC denunciar |
| Física | Violar e depois respeitar Nyquist na amostragem; passar do limite de Shannon; comparar NRZ e Manchester com os mesmos bits |
| Segurança | Mandar um segredo com a chave pública de Bob; quebrar a cifra de César por força bruta; bloquear uma porta no firewall |
| Destino | Abrir o pacote até o HTTP; montar a linha do tempo do clique à resposta; achar a etapa mais lenta |

## Outras jornadas

Um seletor na tela inicial troca o cenário. Só as camadas em que o conceito muda ganham conteúdo próprio; as outras
usam o da jornada padrão.

| Jornada | O que ensina de novo | Camadas com conteúdo próprio |
|---|---|---|
| Ping (ICMP) | Pilha sem transporte nem aplicação | Rede, Destino |
| Chamada de voz (SIP e RTP) | UDP, e por que não reenviar | Aplicação, Transporte |
| E-mail (SMTP) | Repasse entre servidores e fila de reenvio | Aplicação |
| Entrar no Wi-Fi (802.11 e DHCP) | O que acontece antes de ter um endereço | Enlace, Rede |
| Vídeo em partes (DASH) | Pedidos seguidos e troca de qualidade | Aplicação, Transporte |
| VPN (IPsec) | Um pacote dentro de outro | Rede, Segurança |
