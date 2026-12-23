# Lições

O site tem duas partes:

- **Jornada** (`/`): uma página com rolagem. A cena 3D fica ao fundo e muda a cada parada, da introdução
  à sétima lição.
- **Simuladores** (`/licoes/...`): uma tela por lição, aberta pelo botão "Explorar no simulador" ou pelo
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

Quatro computadores ligados a um switch. A cada quadro, o switch anota de onde ele veio e decide por onde
enviar. Dá para trocar bits do quadro e ver a divisão do CRC feita como no papel.

- **Missões:** fazer um quadro sair por uma só porta; fazer o switch descartar um quadro; enganar o CRC com
  um quadro estragado.
- **Simplificações:** o quadro tem 8 bits de dados e 4 de CRC. O ruído só atinge o primeiro cabo, e os
  endereços aprendidos não expiram.
- **Motor:** [`src/engines/link`](../src/engines/link)

## 5. Física

Dezesseis bits viram tensão num cabo. Dá para escolher entre os códigos NRZ, Manchester e PAM-4, mudar a
distância e o ruído, e instalar um repetidor. O osciloscópio mostra o sinal que sai e o que chega.

- **Missões:** passar do limite de Shannon; acertar três envios com quatro níveis; acertar três envios a
  200 m.
- **Simplificações:** a perda por metro é exagerada para o efeito caber em 200 m. Não há distorção, e o
  destinatário sabe exatamente quando medir.
- **Motor:** [`src/engines/signal`](../src/engines/signal)

## 6. Segurança

Tráfego legítimo e ataques chegam misturados a um firewall. Dá para escrever regras, mudar a ordem delas e
ligar a memória de conexões. Um painel mostra o que um espião lê do login, com HTTP e com HTTPS.

- **Missões:** fazer a ordem anular uma regra; esconder do espião a senha do login; acertar sete decisões
  seguidas.
- **Simplificações:** cada conversa aparece como um só pacote, e as respostas do servidor da empresa não são
  mostradas. A visão do espião com HTTPS é um registro TLS gravado, não uma cifra feita na hora.
- **Motor:** [`src/engines/security`](../src/engines/security)

## 7. Destino

O leitor faz o papel do servidor. Para cada pacote, compara o que chegou com o que era esperado e decide se
abre a camada seguinte ou recusa o pacote por um campo. O painel mostra os bytes em hexadecimal.

- **Missões:** abrir um pacote bom até o pedido; achar um defeito em cada uma das quatro camadas; acertar
  cinco pacotes seguidos.
- **Simplificações:** o pedido cabe em um só pacote e chega sem TLS. Os bytes seguem o formato real, com FCS
  e checksums calculados.
- **Motor:** [`src/engines/arrival`](../src/engines/arrival)
