# Redes Interativas

![Redes Interativas](public/images/share.png)

Site para aprender redes de computadores vendo a rede funcionar. Uma cena 3D acompanha uma requisição
do navegador ao servidor, camada por camada, e cada camada abre um simulador que se pode mexer, quebrar
e consertar.

| # | Lição | O que se faz no simulador |
|---|---|---|
| 1 | Aplicação | Abrir páginas e acompanhar cada mensagem de DNS, TCP e HTTP |
| 2 | Transporte | Perder segmentos e ver o TCP Reno reagir |
| 3 | Rede | Comparar Dijkstra e vetor de distâncias, prender pacotes num laço e rodar um traceroute |
| 4 | Enlace | Ver um switch aprender endereços, estragar bits e causar colisões num cabo compartilhado |
| 5 | Física | Levar bits por cabo e por rádio, contra ruído, distância e falta de amostras |
| 6 | Segurança | Escrever as regras de um firewall, quebrar uma cifra e usar chave pública |
| 7 | Destino | Conferir os bytes de cada pacote e montar a linha do tempo do clique à página |

Há outras seis jornadas, cada uma com seu mapa. Em `/ping`, um ping mostra as camadas que ele pula, traça a rota e deixa montar a resposta campo
por campo. Em `/wifi`, um computador entra numa rede sem fio, da senha ao endereço. Em `/email`,
uma mensagem espera na fila até o outro servidor atender. Em `/voz`, uma ligação
prefere perder um pedaço a esperar por ele. Em `/video`, a TV escolhe a qualidade de cada parte do filme. Em `/vpn`,
um pacote viaja cifrado dentro de outro, do café até a empresa.

O site existe em português e em inglês (`/en`), com a troca no topo à direita.

Cada jornada tem as próprias lições. O Enlace do ping ensina o ARP; a Segurança do e-mail, como barrar um remetente falso;
o Transporte da VPN, por que não pôr um TCP dentro de outro. São 37 simuladores ao todo.

Feito com Next.js, React Three Fiber e Tailwind CSS. Não há servidor de dados nem cadastro: o
progresso fica no navegador de quem usa.

## Como rodar

Requer Docker com Compose v2.

```bash
docker compose up --build dev
```

O site abre em `http://localhost:3000`. As edições em `src` aparecem no
navegador sem recarregar a página.

## Documentação

| Documento | Responde a |
|---|---|
| [Lições](docs/licoes.md) | O que cada simulador faz, quais são as missões e o que foi simplificado? |
| [Roteiro](docs/roteiro.md) | Quais são as próximas jornadas? |
| [Literatura](docs/literatura.md) | Quais capítulos de Kurose e Forouzan são abordados, e quais ficaram de fora? |
| [Arquitetura](docs/arquitetura.md) | Como o código se divide e o que acontece quando a página roda? |
| [Desenvolvimento](docs/desenvolvimento.md) | Como testar, publicar e criar uma lição? |
| [Decisões (ADR)](docs/adr/README.md) | Por que o projeto é assim? |

## Fontes

O conteúdo se apoia em Kurose e Ross (6ª ed.) e Forouzan (4ª ed.), com textos e desenhos próprios. Os
livros são protegidos por direitos autorais e não acompanham o repositório.

## Licença

[MIT](LICENSE), para o código e os textos deste repositório. Ela não se estende aos livros citados.
