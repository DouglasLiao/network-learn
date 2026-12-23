# Lições

O site tem duas partes:

- **Jornadas** (`/`, `/ping`, `/wifi`, `/email`, `/voz`, `/video` e `/vpn`): páginas com rolagem. A cena 3D fica ao fundo e muda a cada parada, da
  introdução à última lição. O primeiro cartão permite trocar de jornada, e a câmera viaja até o mapa dela.
- **Simuladores** (`/licoes/...`, `/ping/...`, `/wifi/...`, `/email/...`, `/voz/...`, `/video/...` e `/vpn/...`): uma tela por lição, aberta pelo botão "Explorar no simulador" ou pelo
  botão da próxima lição.

Todo simulador tem a mesma estrutura: a cena 3D com câmera livre, os controles, o estado da simulação,
quatro abas de leitura e três missões. As abas trazem o resumo, o protocolo, um exemplo que se pode
executar e uma tabela de dados com indicações de leitura.

Uma lição conta como concluída quando as três missões são cumpridas. A jornada mostra o total.

O menu da jornada começa por "Início", que volta à introdução. O botão "Como funciona", no primeiro cartão, abre
um guia de uso da página. Os textos dele ficam em [`src/content/guide.ts`](../src/content/guide.ts).

## 1. Aplicação

Escolha um site e um caminho, abra a página e acompanhe cada mensagem: consultas ao DNS, abertura do TCP,
pedido e resposta HTTP. Dá para pausar, andar mensagem por mensagem e avançar cinco minutos no tempo.

- **Missões:** abrir uma página sem consultar a raiz do DNS; receber uma resposta 304; fazer o resolvedor
  renovar um endereço vencido.
- **Simplificações:** os tempos são inventados, mas plausíveis. A conexão fecha a cada visita e não há
  criptografia. Só o resolvedor guarda respostas do DNS.
- **Motor:** [`src/engines/application`](../src/engines/application)

## 2. Transporte

Abra uma conexão TCP, envie um arquivo e veja o encerramento. A abertura pode ser feita uma mensagem por vez. Dá
para escolher o tamanho do arquivo, perder um segmento, derrubar e religar a rede, mudar a janela do destinatário e ligar
perda aleatória. O gráfico mostra a janela subir e cair, e os números, os reenvios e o tempo total.

- **Missões:** abrir a conexão, uma mensagem por vez; fazer a janela cair pela metade; forçar um timeout
  derrubando a rede.
- **Simplificações:** conta segmentos em vez de bytes, envia um ACK por segmento e parte sempre do mesmo
  tempo de espera, sem medir a rede. As mensagens de abertura e de encerramento nunca se perdem.
- **Motor:** [`src/engines/transport`](../src/engines/transport)

## 3. Rede

Sete roteadores ligam um computador a um servidor, e dá para escolher em quais deles cada um fica. As tabelas podem
vir do algoritmo de Dijkstra, mostrado passo a passo, ou do vetor de distâncias, mostrado rodada a rodada. Cada
pacote leva seu TTL à vista. O traceroute envia pacotes com TTL 1, 2, 3 e lista quem responde.

- **Missões:** achar outra rota de menor custo sem derrubar nada; refazer a rota por vetor de distâncias;
  prender um pacote num laço até o TTL zerar.
- **Como o laço surge:** não é simulado à parte. Ao perder os dois enlaces do destino, o vetor de distâncias conta
  até o infinito, e os roteadores apontam uns para os outros.
- **Simplificações:** em estado de enlace, as tabelas mudam na hora. No vetor de distâncias, todos trocam ao mesmo
  tempo, e o infinito é 64, não 16 como no RIP. O TTL começa em 8. O aviso ICMP volta pelo caminho do pacote.
- **Motor:** [`src/engines/routing`](../src/engines/routing)

## 4. Enlace

São dois experimentos. No **switch**, quatro computadores trocam quadros, e a tabela MAC se preenche com a origem de
cada um. Dá para trocar bits do quadro e ver a divisão do CRC feita como no papel. No **cabo compartilhado**, os mesmos
computadores disputam um só meio: escutam, colidem, reforçam a colisão e sorteiam quanto esperar.

- **Missões:** fazer o switch aprender onde está cada MAC; trocar um bit e ver o CRC denunciar; causar uma colisão e
  esperar os dois quadros chegarem.
- **Simplificações:** o quadro tem 8 bits de dados e 4 de CRC. O ruído só atinge o primeiro cabo, e os endereços
  aprendidos não expiram. No cabo compartilhado, o sinal anda devagar, mas nas proporções da norma.
- **Motor:** [`src/engines/link`](../src/engines/link)

## 5. Física

São três experimentos. No **cabo**, dezesseis bits viram tensão em NRZ, Manchester ou PAM-4, com controle da
distância, da banda e do ruído, e um repetidor. Na **amostragem**, a quantidade de medidas por ciclo decide se a onda
pode ser refeita. Na **modulação**, os bits viram ASK, FSK, PSK ou QAM, e a constelação mostra os erros.

- **Missões:** estragar um sinal com poucas amostras e recuperá-lo; passar do limite de Shannon no cabo; achar um cabo
  em que o NRZ erra e o Manchester acerta.
- **Simplificações:** a perda por metro é exagerada para o efeito caber em 200 m. O sinal do cabo tem cantos retos, e o
  destinatário sabe exatamente quando medir. Na modulação, o canal só soma ruído.
- **Motor:** [`src/engines/signal`](../src/engines/signal)

## 6. Segurança

São dois experimentos. No **firewall**, tráfego legítimo e ataques chegam misturados. Dá para escrever regras, mudar a
ordem delas, ligar a memória de conexões e ver o que um espião lê do login, com HTTP e com HTTPS. Nas **cifras**, Alice
escreve a Bob, e Eva copia o que passa: com César, com a chave pública de Bob ou com a chave privada de Alice, que
assina sem esconder.

- **Missões:** barrar um ataque com uma regra de porta; quebrar a cifra de César por força bruta; mandar um segredo que
  só Bob consegue ler.
- **Simplificações:** cada conversa aparece como um só pacote, e as respostas do servidor da empresa não são mostradas.
  A visão do espião com HTTPS é um registro TLS gravado. As chaves RSA têm 12 e 13 bits, e cada byte é cifrado sozinho.
- **Por que o custo é contado em operações:** com chaves tão pequenas, o tempo medido no navegador não diria nada
  sobre o custo de uma cifra real.
- **Motor:** [`src/engines/security`](../src/engines/security)

## 7. Destino

São dois experimentos. Em **abrir o pacote**, o leitor faz o papel do servidor: compara o que chegou com o que era
esperado e abre a camada seguinte ou recusa o pacote por um campo. O painel mostra os bytes em hexadecimal. Na **linha
do tempo**, ele põe em ordem DHCP, ARP, DNS, TCP, TLS e HTTP, e a peça errada explica o que falta antes dela. Com a
linha montada, muda a distância do servidor e o que já estava pronto, e vê onde o tempo vai.

- **Missões:** abrir um pacote bom até o HTTP; montar a linha do tempo do clique; cortar o tempo total pela metade.
- **Simplificações:** o pedido cabe em um só pacote e chega sem TLS. Os bytes seguem o formato real, com FCS e
  checksums calculados. Na linha do tempo, uma etapa só começa quando a outra termina, a página é um arquivo só, e os
  tempos são típicos, não medidos.
- **Motor:** [`src/engines/arrival`](../src/engines/arrival)

## Jornada do ping

Fica em `/ping`. O pacote leva ICMP direto dentro do IP, então a parada **Pilha** ocupa o lugar de Aplicação e
Transporte, e a faixa da mensagem mostra o TCP riscado. Enlace, Física e Segurança usam os simuladores acima, com as
mesmas missões. Rede e Destino têm os seus.

### Rede, no ping

Um caminho fixo de quatro roteadores até o alvo. No **ping**, dá para escolher o alvo, o TTL e a perda, e testar a porta
443 para comparar. No **traceroute**, um pedido por TTL monta a lista de quem está no caminho. Há três alvos: um servidor
que responde, um que ignora o ping e um endereço sem dono.

- **Missões:** fazer um roteador responder; descobrir o caminho até a loja; achar um servidor no ar que ignora o ping.
- **O roteador calado:** Trânsito repassa tudo, mas não avisa quando descarta. É ele o asterisco do traceroute.
- **Simplificações:** a volta usa o caminho da ida, cada TTL recebe um só pedido, e a espera de quem não responde não
  aparece.
- **Motor:** [`src/engines/ping/probe.ts`](../src/engines/ping/probe.ts)

### Destino, no ping

O leitor faz o papel do sistema operacional e decide, campo por campo, o que muda entre o pedido e a resposta. O painel
compara os bytes das duas mensagens, com checksums calculados.

- **Missões:** montar uma resposta que o ping aceite; ser recusado só por causa da soma; mandar uma resposta que ninguém
  esperava.
- **Simplificações:** o pedido leva 16 bytes de dados. Uma resposta com tipo 8 provocaria outra resposta, que não é
  mostrada.
- **Motor:** [`src/engines/ping/echo.ts`](../src/engines/ping/echo.ts)

## Jornada do Wi-Fi

Fica em `/wifi`, e segue a ordem do tempo, de baixo para cima: Física, Enlace, Segurança, Rede e Destino. O mapa é uma
casa vista por dentro, com ondas de rádio e Eva do lado de fora. A faixa da mensagem troca Ethernet por 802.11 e TCP por UDP. Enlace e Rede
têm simuladores próprios. No Destino, vale a linha do tempo que começa no DHCP.

### Enlace, no Wi-Fi

O notebook entra numa rede WPA2 em dez mensagens: procura, associação e aperto de mão de quatro vias. Eva ouve tudo. Um
painel separa o que passou pelo ar do que nunca saiu do notebook. Depois, dá para testar uma lista de senhas comuns contra
o que Eva gravou.

- **Missões:** entrar na rede com a senha certa; ver quando a senha errada aparece; escolher uma senha que Eva não
  descubra.
- **As chaves são de verdade:** PBKDF2, HMAC-SHA1 e a derivação do WPA2, conferidas contra os vetores publicados. O
  motor não usa o `crypto.subtle` do navegador, que só existe em HTTPS.
- **Simplificações:** a assinatura cobre um texto curto, não a mensagem inteira. A rede, as senhas e a lista são fixas.
- **Motor:** [`src/engines/wifi/join.ts`](../src/engines/wifi/join.ts)

### Rede, no Wi-Fi

Quatro aparelhos pedem endereço a um roteador que tem de dois a quatro para emprestar. Dá para ligar, desligar e deixar
o tempo passar. Uma tabela mostra os empréstimos, e outra, os IPs de cada mensagem.

- **Missões:** conseguir um endereço; voltar à rede em duas mensagens; esgotar os endereços e resolver.
- **Desligar não avisa:** o empréstimo continua até vencer, como na prática.
- **Simplificações:** o prazo é de uma hora, há um só servidor, e um aparelho sem endereço só tenta de novo quando o
  leitor pede.
- **Motor:** [`src/engines/wifi/dhcp.ts`](../src/engines/wifi/dhcp.ts)

## Jornada do e-mail

Fica em `/email`. O mapa mostra duas agências de correio, uma para cada servidor, com cartas que esperam na fila. Só a
Aplicação tem simulador próprio. Transporte, Rede, Segurança e Destino usam os da jornada padrão.

### Aplicação, no e-mail

Ana manda mensagens para a Bia, e o servidor da Bia pode ser desligado. Uma transcrição mostra a conversa em SMTP, linha
por linha, e uma tabela mostra a fila, com as tentativas e o tempo até a próxima.

- **Missões:** entregar uma mensagem; fazer uma esperar na fila e chegar depois; receber uma de volta.
- **Duas formas de voltar:** na hora, se a caixa não existe (550), ou depois de cinco dias sem resposta.
- **Simplificações:** o servidor está no ar ou não, sem recusas passageiras. Não há STARTTLS nem conferência de spam. Os
  intervalos começam em 30 minutos e dobram até 4 horas.
- **Motor:** [`src/engines/email/mail.ts`](../src/engines/email/mail.ts)

## Jornada da voz

Fica em `/voz`. O mapa mostra dois telefones em palcos, com um servidor SIP no alto que só apresenta um ao outro. A voz
segue por baixo, em pedaços regulares, e os que se perdem não voltam. Rede, Segurança e Destino usam os simuladores da
jornada padrão.

### Aplicação: SIP

Você liga para o Beto pelo nome, e um servidor leva o convite até o telefone dele. Quem usa decide pelos dois: atender,
recusar, desistir ou desligar. Entre as ligações, o telefone do Beto muda de lugar, desliga ou troca de formatos de som.

- **Missões:** completar uma ligação; falar com o Beto em dois lugares; ver a ligação falhar por falta de formato.
- **Caminhos:** as mensagens do convite passam pelo servidor. Do ACK em diante, tudo vai direto, inclusive a voz.
- **Simplificações:** um só servidor, sem senha, e telefones com endereço público, sem NAT nem firewall.
- **Motor:** [`src/engines/voice/call.ts`](../src/engines/voice/call.ts)

### Transporte: RTP

Dois segundos de fala viram 100 pacotes. Quem usa ajusta a variação do atraso, a perda e a espera de quem recebe, e
compara três modos: RTP, RTP com cópia no pacote seguinte e reenvio em ordem, como no TCP. O gráfico mostra a demora de
cada pacote contra a hora de tocá-lo, e a faixa, o que foi ouvido.

- **Missões:** uma ligação boa com 40 ms ou mais de variação; 97% da fala ouvida com 10% de perda ou mais; menos de 90%
  no modo do TCP, com 5% de perda ou mais.
- **Notas:** boa, com 97% ou mais ouvidos e até 150 ms da boca ao ouvido; aceitável, com 90% e até 400 ms. Os limites de
  demora são da ITU-T G.114; os de fala ouvida foram escolhidos para o simulador.
- **Sorteio fixo:** os mesmos pacotes têm azar em toda execução, para que mudar um ajuste mostre só o efeito dele.
- **Simplificações:** espera fixa, perdas espalhadas e reenvio que custa sempre 180 ms e dá certo de primeira.
- **Motor:** [`src/engines/voice/playout.ts`](../src/engines/voice/playout.ts)

## Jornada do vídeo

Fica em `/video`. O mapa mostra um servidor de origem distante e as cópias dele, uma delas perto de casa. Rede, Segurança
e Destino usam os simuladores da jornada padrão.

### Aplicação: vídeo em partes (DASH)

Um vídeo de 160 s, em 40 partes, passa oito vezes mais rápido. Durante a reprodução, quem usa muda a rede e a qualidade,
ou pula 40 s. A cena mostra cada parte a caminho, a reserva diante da TV e a imagem mais ou menos nítida. O gráfico mostra
a reserva ao longo do tempo, e a faixa, a qualidade e o fim de cada parte.

- **Missões:** fazer o vídeo travar; atravessar uma queda da rede sem travar, no automático; jogar fora 20 s já baixados.
- **Escolha automática:** até 80% da taxa medida, ou 50% com menos de 10 s guardados. Desiste de uma parte que chegaria
  tarde e a pede mais leve.
- **Simplificações:** a rede só muda quando mandam, não há perdas e as taxas de cada qualidade são fixas.
- **Motor:** [`src/engines/video/player.ts`](../src/engines/video/player.ts)

### Transporte: conexões e distância

O mesmo trecho de 40 s é baixado com uma conexão nova por parte, sempre a mesma ou todos os pedidos juntos, de um servidor
perto, no país ou além do oceano. O gráfico separa o tempo com vídeo chegando do tempo de espera, e uma tabela guarda os
últimos downloads.

- **Missões:** usar menos da metade da rede; cortar o tempo pela metade só aproximando o servidor; usar 80% da rede de longe.
- **Contas:** duas idas e voltas para abrir (TCP e TLS 1.3), uma por pedido e janela que começa em 10 segmentos e dobra.
- **Simplificações:** sem perdas nem pausas entre os pedidos, e a mesma taxa de 20 Mb/s em qualquer distância.
- **Motor:** [`src/engines/video/fetching.ts`](../src/engines/video/fetching.ts)

## Jornada da VPN

Fica em `/vpn`. O mapa vai de um café a uma empresa, com um túnel por cima da internet. Aplicação, Transporte e Destino
usam os simuladores da jornada padrão.

### Rede: o túnel

Um pacote sai do café para um servidor interno ou para um site público. Quem usa escolhe o que vai pela VPN (nada, só a
empresa ou tudo) e o tamanho do pacote. A tela desenha o pacote de dentro e o de fora a cada trecho, e mostra o que o café
e o destino ficaram sabendo.

- **Missões:** alcançar o servidor interno; falar com a empresa pelo túnel e com o site por fora; estourar o limite do
  enlace e fazer caber.
- **Contas:** embrulho de ESP em modo túnel, com AES-GCM e UDP. O maior pacote que cabe em 1500 bytes tem 1438.
- **Simplificações:** o túnel já está montado, e só se vê a ida.
- **Motor:** [`src/engines/vpn/tunnel.ts`](../src/engines/vpn/tunnel.ts)

### Segurança: ESP sob ataque

Eva está no caminho. Ela olha, altera, segura ou repete pacotes, contra três proteções: só túnel, AH ou ESP. Uma faixa
mostra os números que o gateway recebeu e a janela dos que ainda aceita.

- **Missões:** ler um pacote que não dá para alterar; ver uma cópia ser barrada; fazer um pacote bom chegar velho demais.
- **Ordem das conferências:** a da RFC 4303. O número só é anotado depois que a integridade confere.
- **Simplificações:** janela de 8 números, chaves já combinadas e AH passando pelo NAT, o que na prática não acontece.
- **Motor:** [`src/engines/vpn/gateway.ts`](../src/engines/vpn/gateway.ts)
