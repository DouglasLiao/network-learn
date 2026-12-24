# Lições

O site tem duas partes:

- **Jornadas** (`/`, `/ping`, `/wifi`, `/email`, `/voz`, `/video` e `/vpn`): páginas com rolagem. A cena 3D fica ao fundo e muda a cada parada, da
  introdução à última lição. O primeiro cartão permite trocar de jornada, e a câmera viaja até o mapa dela.
- **Simuladores** (`/licoes/...`, `/ping/...`, `/wifi/...`, `/email/...`, `/voz/...`, `/video/...` e `/vpn/...`): uma tela por lição, aberta pelo botão "Explorar no simulador" ou pelo
  botão da próxima lição.

Todo simulador tem a mesma estrutura: a cena 3D com câmera livre, os controles, o estado da simulação,
quatro abas de leitura e três missões. As abas trazem o resumo, o protocolo, um exemplo que se pode
executar e uma tabela de dados com indicações de leitura.

Cada jornada tem as próprias lições, com experimento e missões sobre o assunto dela. O botão "Outras jornadas", no topo do
simulador, leva à mesma camada em outro caminho. O motivo está na [decisão 0020](adr/0020-licoes-proprias-em-cada-jornada.md).

Uma lição conta como concluída quando as três missões são cumpridas. A jornada mostra o total.

O menu da jornada começa por "Início", que volta à introdução. O botão "?", ao lado do primeiro título, abre
um guia de uso da página. Os textos dele ficam em [`src/content/guide.ts`](../src/content/guide.ts).
O botão do olho, em cada parada, oculta o painel de texto, e a cena passa a ocupar a tela. A escolha vale para todas as
paradas e jornadas até a página ser recarregada. Em telas pequenas, duas setas no canto inferior esquerdo levam à parada
anterior e à próxima.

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
Transporte, e a faixa da mensagem mostra o TCP riscado.

### Rede, no ping

Um caminho fixo de quatro roteadores até o alvo. No **ping**, dá para escolher o alvo, o TTL e a perda, e testar a porta
443 para comparar. No **traceroute**, um pedido por TTL monta a lista de quem está no caminho. Há três alvos: um servidor
que responde, um que ignora o ping e um endereço sem dono.

- **Missões:** fazer um roteador responder; descobrir o caminho até a loja; achar um servidor no ar que ignora o ping.
- **O roteador calado:** Trânsito repassa tudo, mas não avisa quando descarta. É ele o asterisco do traceroute.
- **Simplificações:** a volta usa o caminho da ida, cada TTL recebe um só pedido, e a espera de quem não responde não
  aparece.
- **Motor:** [`src/engines/ping/probe.ts`](../src/engines/ping/probe.ts)

### Enlace, no ping: o ARP

Uma casa com computador, celular, TV e roteador, mais dois sites do lado de fora. Quem usa escolhe o alvo do ping e vê a
pergunta ARP ir a todos e a resposta voltar só para quem perguntou. Dá para desligar a TV e deixar um minuto passar. Um
painel mostra os campos do quadro em trânsito, e outro, a tabela ARP e o que o ping imprimiu.

- **Missões:** dar um ping num vizinho sem precisar do ARP; alcançar dois sites com uma só pergunta; receber duas mensagens
  diferentes da mesma TV desligada.
- **Duas falhas:** sem resposta ao ARP, o próprio computador diz "host inacessível" e o ping nem sai. Com o MAC ainda na
  tabela, o ping sai e some: "esgotado o tempo".
- **Simplificações:** cada resposta vale 60 segundos e some no fim do prazo, sem a conferência que os sistemas reais fazem.
  Só se vê a tabela do computador. Os atrasos são fixos.
- **Motor:** [`src/engines/ping/neighbors.ts`](../src/engines/ping/neighbors.ts)

### Física, no ping: de que é feito o tempo

Um ping cruza um só enlace, por fibra, satélite baixo ou satélite geoestacionário. Quem usa muda a distância, a taxa e o
tamanho do pacote. A cena mostra os bits ocupando o caminho, e o painel separa a saída dos bits da viagem. Uma tabela
guarda os últimos pings.

- **Missões:** aumentar a taxa 10 vezes e quase não mudar o ping; achar um ping em que os bits demoram mais a sair que a
  viajar; ir a outro continente e voltar em menos de 90 ms.
- **Contas:** 200.000 km/s na fibra e 299.792 km/s no vácuo. O satélite baixo fica a 550 km, e o alto, a 35.786 km.
- **Simplificações:** sem roteadores, filas nem processamento, fibra em linha reta e satélites no lugar ideal, que se falam
  direto. Cena e tempo fora de escala.
- **Motor:** [`src/engines/ping/trip.ts`](../src/engines/ping/trip.ts)

### Segurança, no ping: filtrar o ICMP

Um firewall decide sobre quatro mensagens ICMP que chegam de fora: pedido de eco, resposta de eco, pacote grande demais e
tempo excedido. Quatro testes mostram o efeito das regras: uma varredura, uma inundação, uma página em pacotes grandes e um
traceroute de dentro para fora.

- **Missões:** fazer uma página abrir e travar; segurar uma inundação sem calar o servidor; esconder a rede sem quebrar a
  página nem o traceroute, tudo com as mesmas regras.
- **O limite:** um balde de fichas, com 5 guardadas e 10 novas por segundo. Ele segura a inundação, mas não esconde a rede.
- **Simplificações:** regras só na entrada e por tipo, sem memória de conexões. O firewall não conta como salto. O servidor
  insiste três vezes com o mesmo tamanho.
- **Motor:** [`src/engines/ping/filter.ts`](../src/engines/ping/filter.ts)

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
casa vista por dentro, com ondas de rádio e Eva do lado de fora. A faixa da
mensagem troca Ethernet por 802.11 e TCP por UDP.

### Física, no Wi-Fi

O leitor leva o notebook por uma casa de 15 por 8 metros, com quatro paredes no caminho até o quintal, e escolhe a faixa de
2,4, 5 ou 6 GHz. O chão mostra a modulação possível em cada metro quadrado, e um clique nele também move o notebook. Em
2,4 GHz há um vizinho no canal 6, e dá para trocar o próprio canal. Uma tabela compara as três faixas no mesmo lugar.

- **Missões:** achar um lugar em que 2,4 GHz vence 5 GHz; passar de 550 Mb/s com uma parede no caminho; dividir o canal,
  sofrer ruído e escapar do vizinho, sem sair do lugar.
- **Contas:** perda no primeiro metro pela frequência, expoente 3 com a distância e perda fixa por parede. A sobra sobre o
  ruído escolhe entre nove modulações, de BPSK 1/2 a 256-QAM 3/4, e a taxa sai das subportadoras do 802.11ac.
- **O vizinho:** no mesmo canal, os rádios que se ouvem se revezam, e sobra metade do tempo. No canto mais distante da sala, ele chega
  fraco demais para isso e não atrapalha. Num canal que cobre parte do seu, ele vira
  ruído na proporção da parte coberta.
- **Simplificações:** paredes iguais, sem portas, móveis nem reflexos. O vizinho fala o tempo todo. As três faixas usam a
  conta do Wi-Fi 5, com uma antena de cada lado e a mesma potência. A taxa é a do ar. As perdas por parede e os mínimos de
  cada modulação são valores típicos, não da norma.
- **Motor:** [`src/engines/wifi/coverage.ts`](../src/engines/wifi/coverage.ts)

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

### Segurança, no Wi-Fi

São dois experimentos. Na **gravação**, o leitor usa uma rede aberta, WPA2 ou WPA3 enquanto Eva grava, e depois conta a
senha a ela. Na **rede gêmea**, Eva anuncia uma rede com o mesmo nome, e o leitor escolhe a proteção, se ela sabe a senha,
o site e se ela finge ser o site. Diante do aviso do navegador, decide voltar ou continuar.

- **Missões:** ver uma gravação antiga se abrir no WPA2; contar a senha a Eva sem abrir a gravação; cair na rede gêmea e
  recusar o banco falso.
- **As chaves são calculadas:** no WPA2, Eva refaz a mesma derivação da lição de Enlace. No WPA3, há uma troca SAE completa
  (RFC 7664), e a conta de Eva não fecha porque falta o segredo sorteado.
- **Simplificações:** os números do SAE têm 63 bits, a cifra dos dados é uma troca simples com selo, no lugar do AES, e o
  HTTPS aparece só pelo resultado da conferência do certificado.
- **Motor:** [`src/engines/wifi/wiretap.ts`](../src/engines/wifi/wiretap.ts) e
  [`src/engines/wifi/sae.ts`](../src/engines/wifi/sae.ts)

### Rede, no Wi-Fi

Quatro aparelhos pedem endereço a um roteador que tem de dois a quatro para emprestar. Dá para ligar, desligar e deixar
o tempo passar. Uma tabela mostra os empréstimos, e outra, os IPs de cada mensagem.

- **Missões:** conseguir um endereço; voltar à rede em duas mensagens; esgotar os endereços e resolver.
- **Desligar não avisa:** o empréstimo continua até vencer, como na prática.
- **Simplificações:** o prazo é de uma hora, há um só servidor, e um aparelho sem endereço só tenta de novo quando o
  leitor pede.
- **Motor:** [`src/engines/wifi/dhcp.ts`](../src/engines/wifi/dhcp.ts)

### Destino, no Wi-Fi

"Conectado, sem internet." Há um defeito escondido entre seis: sem endereço do DHCP, saída errada, DNS fora do ar, portal
de entrada, provedor fora do ar ou defeito no site. Cinco testes mostram até onde cada pacote chega, e o leitor acusa um
suspeito. Se erra, a tela aponta o teste que separa os dois.

- **Missões:** achar um defeito com provas; provar um com no máximo dois testes; provar três defeitos diferentes.
- **Prova:** só conta se os resultados já vistos deixam um único suspeito. Acertar no chute não cumpre missão.
- **Simplificações:** um só defeito por vez, sem memória do DNS. O servidor de fora sempre responde ao ping. O portal barra
  o ping e deixa passar os nomes. As mensagens da tela resumem as de cada sistema. A ordem dos defeitos é fixa.
- **Motor:** [`src/engines/wifi/diagnosis.ts`](../src/engines/wifi/diagnosis.ts)

## Jornada do e-mail

Fica em `/email`. O mapa mostra duas agências de correio, uma para cada servidor, com cartas que esperam na fila.

### Aplicação, no e-mail

Ana manda mensagens para a Bia, e o servidor da Bia pode ser desligado. Uma transcrição mostra a conversa em SMTP, linha
por linha, e uma tabela mostra a fila, com as tentativas e o tempo até a próxima.

- **Missões:** entregar uma mensagem; fazer uma esperar na fila e chegar depois; receber uma de volta.
- **Duas formas de voltar:** na hora, se a caixa não existe (550), ou depois de cinco dias sem resposta.
- **Simplificações:** o servidor está no ar ou não, sem recusas passageiras. Não há STARTTLS nem conferência de spam. Os
  intervalos começam em 30 minutos e dobram até 4 horas.
- **Motor:** [`src/engines/email/mail.ts`](../src/engines/email/mail.ts)

### Transporte: uma conexão por trecho

A mensagem cruza duas conexões TCP, do computador ao servidor de quem envia e de lá ao servidor da Bia. Quem usa avança
linha por linha e corta a conexão em qualquer ponto. Uma faixa mostra, em cada instante, quem responde pela mensagem.

- **Missões:** cortar antes do ponto final e entregar uma cópia só; fazer a Bia receber a mesma mensagem duas vezes; cortar
  sem nada se repetir nem esperar.
- **Três momentos:** antes do ponto final, só quem envia responde; entre o ponto e o 250, os dois têm cópia; depois do 250,
  só quem recebeu responde. Uma queda no meio do envio não a faz sumir.
- **Simplificações:** conversa encurtada, sem EHLO, senha nem TLS. O corte leva junto a próxima linha. A nova tentativa
  espera sempre 30 minutos, e a caixa da Bia mostra todas as cópias.
- **Motor:** [`src/engines/email/relay.ts`](../src/engines/email/relay.ts)

### Rede: registros MX

O domínio da Bia tem dois servidores no MX e um site no registro A. Quem usa muda prioridades, derruba servidores, corta um
cabo ou apaga os MX, e envia uma mensagem ou seis. Os pacotes sem saída caem num roteador; as mensagens ficam na fila.

- **Missões:** entregar pelo segundo servidor da lista; dividir mensagens entre dois servidores empatados; entregar a um
  domínio sem MX.
- **Regras:** do menor número para o maior, sorteio nos empates e endereço do domínio só quando não há nenhum MX.
- **Simplificações:** mudanças no DNS valem na hora, cada falha custa um só pacote, os três servidores entregam na mesma
  caixa e o site também atende na porta 25.
- **Motor:** [`src/engines/email/exchangers.ts`](../src/engines/email/exchangers.ts)

### Segurança: SPF, DKIM e DMARC

Eva escolhe o que escreve no De, no envelope e na assinatura. Ana envia mensagens honestas, que podem ser encaminhadas ou
ganhar um rodapé no caminho. O servidor da Bia confere tudo no DNS e segue a política do domínio que aparece no De.

- **Missões:** barrar uma falsa que passa no SPF; entregar uma encaminhada que falha no SPF; ver uma mensagem honesta ser
  barrada.
- **Limite mostrado:** um domínio parecido, registrado por Eva, passa em tudo.
- **Simplificações:** o alinhamento exige domínios iguais, a assinatura cobre só o texto, o domínio da Eva sempre pede
  `none` e o servidor segue a política ao pé da letra.
- **Motor:** [`src/engines/email/authentication.ts`](../src/engines/email/authentication.ts)

### Destino: IMAP e POP3

Uma caixa, um celular e um computador. Quem usa lê, arquiva e apaga em cada aparelho, desliga a rede de um deles e troca de
protocolo: IMAP, POP3 que baixa e apaga ou POP3 que baixa e deixa.

- **Missões:** ler num aparelho e ver lida no outro; mudar algo sem rede e contar ao servidor depois; fazer uma mensagem
  faltar num dos aparelhos.
- **Simplificações:** sem senha nem TLS. No IMAP, os aplicativos ficam sempre à escuta e guardam as mensagens inteiras, e
  uma mensagem arquivada mantém o número.
- **Motor:** [`src/engines/email/mailbox.ts`](../src/engines/email/mailbox.ts)

## Jornada da voz

Fica em `/voz`. O mapa mostra dois telefones em palcos, com um servidor SIP no alto que só apresenta um ao outro. A voz
segue por baixo, em pedaços regulares, e os que se perdem não voltam.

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

### Rede: filas e jitter

Dois segundos de ligação disputam a saída de um roteador com um download de pacotes grandes. Quem usa escolhe a ordem de
saída (fila única, voz primeiro ou meio a meio), a taxa do enlace, quantas ligações passam e quantos pacotes cabem em cada
fila. A cena mostra as filas crescerem, e o gráfico, quanto cada pacote de voz demorou para sair.

- **Missões:** ver um download espalhar a voz em 40 ms ou mais; com prioridade e uma só ligação, esperar mais de 20 ms;
  achar quando metade do enlace não basta para a voz.
- **Contas:** o tempo de saída é o tamanho dividido pela taxa: 200 bytes de voz (G.711 com cabeçalhos) ou 1500 de download.
  Um pacote que começou a sair não é interrompido. O modo meio a meio é uma fila justa ponderada, com pesos iguais.
- **Simplificações:** o download chega em rajadas fixas, sem reduzir o ritmo como o TCP. Só há a fila de um roteador, os
  lugares contam pacotes, e os cabeçalhos do enlace ficam fora da conta.
- **Motor:** [`src/engines/voice/queue.ts`](../src/engines/voice/queue.ts)

### Segurança: NAT e escuta

São dois experimentos. Em **abrir caminho**, os dois telefones estão atrás de roteadores, e quem usa escolhe a rede do Beto
e o endereço que vai no convite: o do aparelho, o visto pelo STUN ou o do repasse. Uma tabela mostra as portas abertas e
quem pode entrar por elas. Em **quem escuta**, Eva copia uma de três frases, em RTP ou SRTP, com taxa fixa ou variável, e
tenta dizer qual foi.

- **Missões:** ouvir-se nos dois sentidos sem repasse; achar a rede em que o STUN falha e resolver com o TURN; descobrir uma
  frase cifrada só pelo tamanho dos pacotes.
- **Só vale o primeiro palpite:** cada mudança traz outra ligação, para que ouvir sem cifra não entregue a resposta. Acertar
  com taxa fixa é sorte e não conta.
- **Simplificações:** cada telefone usa só o endereço do convite, sem os testes do ICE, e as portas não vencem. Na escuta, o
  som tem 8 amostras por pacote, a cifra usa HMAC-SHA1 no lugar do AES, e o ritmo das frases é exagerado.
- **Motores:** [`src/engines/voice/traversal.ts`](../src/engines/voice/traversal.ts) e
  [`src/engines/voice/wiretap.ts`](../src/engines/voice/wiretap.ts)

### Destino: espera adaptada

Doze frases curtas atravessam uma rede que pode piorar e melhorar no meio. A espera é fixa ou segue as médias do atraso e do
desvio, com memória e margem ajustáveis, e só muda entre frases. As perdas podem ser espalhadas ou em sequência, e o telefone
pode repetir o som anterior nos buracos. A cena é uma esteira de tempo: cada pacote precisa cair no seu lugar antes do fim.

- **Missões:** ouvir 90% da fala com espera fixa numa rede que piora e melhora; ouvir os mesmos 90% com até 220 ms de demora
  média; disfarçar a perda espalhada e ver a em sequência aparecer.
- **Por que 90% e 220 ms:** nenhuma espera fixa do controle alcança os dois juntos, e um teste confere isso.
- **Contas:** as fórmulas do Kurose, seção 7.3.2, com o peso `u` e a margem `K` à escolha.
- **Simplificações:** a rede muda de uma frase para outra, as frases têm o mesmo tamanho, os relógios estão certos, e o
  disfarce cobre até 2 pacotes seguidos, um limite escolhido para o simulador.
- **Motor:** [`src/engines/voice/talk.ts`](../src/engines/voice/talk.ts)

## Jornada do vídeo

Fica em `/video`. O mapa mostra um servidor de origem distante e as cópias dele, uma delas perto de casa.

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

### Rede: cópias por perto (CDN)

Você pede filmes a uma CDN com servidores na sua cidade, em outra cidade e em outro país. Quem usa escolhe o filme e o
resolvedor de DNS, e pode lotar ou derrubar cada servidor. A cena mostra a pergunta ao DNS, a conexão, a busca na origem e as
cópias que ficam. Duas tabelas guardam o conteúdo de cada servidor e os últimos pedidos.

- **Missões:** receber um filme sem incomodar a origem; trazer de volta um filme descartado; ser atendido longe com um
  servidor mais perto livre.
- **O ponto cego:** a CDN escolhe pelo lugar do resolvedor. Uma opção faz o resolvedor avisar a rede de quem pergunta (RFC
  7871), e a escolha volta a ser boa.
- **Simplificações:** o filme é uma peça só, e só se conta o tempo até ele começar a chegar. Cada pedido refaz a pergunta ao
  DNS. As cópias só nascem de pedidos, e o servidor guarda dois filmes. A cena alonga os trechos curtos.
- **Motor:** [`src/engines/video/copies.ts`](../src/engines/video/copies.ts)

### Segurança: o que os tamanhos revelam

Alguém assiste a um de quatro filmes fictícios, cifrado, e quem usa está no caminho. Só vê o tamanho de cada parte, compara
com um catálogo e acusa um filme. Depois passa à defesa: escolhe um enchimento e vê quantos bytes ele custa.

- **Missões:** reconhecer um filme sem enchimento; reconhecer um apesar dele; deixar quem observa em dúvida até o fim.
- **Acertar no chute não vale:** a missão só conta se nenhum outro filme do catálogo explicar o que foi visto.
- **Simplificações:** filmes e tamanhos inventados, com a mesma duração e uma só qualidade. Quem observa sabe onde cada parte
  começa e que enchimento foi usado.
- **Motor:** [`src/engines/video/sizes.ts`](../src/engines/video/sizes.ts)

### Destino: quadros I, P e B

Um segundo de filme tem 24 quadros. Em **Decodificar**, quem usa abre um por um, e um quadro só abre depois daqueles de que
depende. Em **Estragar**, escolhe um quadro perdido e vê quantas imagens vão junto. O tamanho do grupo e os quadros B podem
mudar, e uma tabela compara a taxa com a duração de um erro.

- **Missões:** abrir um grupo inteiro com quadros B; pular para o quadro 20 abrindo no máximo 5; estragar 12 imagens com um só
  quadro, e só uma com outro.
- **Simplificações:** cada tipo tem tamanho fixo, os grupos são fechados e um B nunca serve de apoio a outro quadro. Não há
  disfarce do erro.
- **Motor:** [`src/engines/video/frames.ts`](../src/engines/video/frames.ts)

## Jornada da VPN

Fica em `/vpn`. O mapa vai de um café a uma empresa, com um túnel por cima da internet.

### Aplicação: quem traduz os nomes

Quem usa abre a intranet, o site público da empresa ou um jornal, e escolhe quem traduz os nomes (DNS do café, DNS da
empresa ou dividido por domínio) e o que vai pela VPN. Cada pacote leva à vista o nome ou o endereço que se lê nele, ou só
"cifrado". No fim, uma tabela diz quem ficou sabendo do nome: café, empresa e DNS público.

- **Missões:** receber dois endereços para o mesmo nome; vazar um nome com tudo na VPN; abrir a intranet sem o café saber e
  o jornal sem a empresa saber, com os mesmos ajustes.
- **Por que vaza:** o DNS do café está na rede local, e o computador fala direto com ela mesmo com todo o tráfego no túnel.
- **Quem sabe:** pela pergunta ao DNS ou pela conexão, porque o começo do HTTPS costuma mostrar o nome.
- **Simplificações:** sem cache, uma só caixa para toda a hierarquia do DNS, e a VPN não bloqueia o DNS do café.
- **Motor:** [`src/engines/vpn/names.ts`](../src/engines/vpn/names.ts)

### Transporte: um TCP dentro de outro

Um ou quatro downloads somam 480 partes e atravessam um túnel sobre UDP ou sobre TCP, com perda de 0 a 5%. A cena mostra a
fila para entrar, a travessia e o que espera a vez na chegada. O gráfico sobrepõe os dois túneis na mesma rede, e a tabela
guarda os últimos tempos e as partes que passaram em dobro.

- **Missões:** quase empatar os dois túneis; fazer 10% dos arquivos passar duas vezes; fazer o túnel sobre TCP levar o dobro
  do tempo.
- **De onde vem o colapso:** não é roteirizado. O mesmo remetente TCP (`tcp.ts`: RFC 5681, 6582 e 6298) roda nas duas
  camadas. Com um download só, a diferença média é de uns 4%, com qualquer perda testada. Com quatro, o túnel freia todos a
  cada perda: 1,8 vez mais lento com 1%, 2,3 com 2% e 2,9 com 3% a 5% (médias de 60 sorteios).
- **Simplificações:** conexões já abertas, 100 partes por segundo, 0,1 s de ida, confirmações que não se perdem, fila de
  entrada sem limite, TCP sem SACK nem F-RTO e sempre o mesmo sorteio. A cena estica a travessia para que se veja.
- **Motores:** [`src/engines/vpn/stacked.ts`](../src/engines/vpn/stacked.ts) e [`tcp.ts`](../src/engines/vpn/tcp.ts)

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

### Destino: na porta da empresa

A pessoa é o gateway. Pelo SPI, escolhe o acordo cuja chave abre o embrulho, compara os endereços de dentro com os
permitidos e entrega ou descarta. Chegam pacotes bons, um com origem de outro parceiro, um para um servidor não permitido e
um de associação desconhecida. Depois da entrega, um colega na rede interna lê o que passou, com HTTP ou HTTPS.

- **Missões:** entregar um pacote bom; barrar um pacote cifrado com uma chave legítima; esconder do colega, com HTTPS, o que
  ele já leu com HTTP.
- **Regra:** os seletores da RFC 4301, seção 5.2, passos 4 e 5: o que não combina com a associação é descartado.
- **Simplificações:** número e integridade conferidos sozinhos (são da lição Segurança), acordo só com endereços, e o colega
  num ponto por onde o pacote passa.
- **Motor:** [`src/engines/vpn/door.ts`](../src/engines/vpn/door.ts)
