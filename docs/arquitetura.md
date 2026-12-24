# Arquitetura

O site é estático. Todas as páginas são geradas no build, e as simulações rodam no navegador de quem usa.

## Camadas

```mermaid
flowchart BT
  constants["constants<br/>valores fixos, por tema"]
  engines["engines<br/>regras dos protocolos"]
  lib["lib<br/>progresso e cores"]
  hooks["hooks<br/>estado e tempo"]
  scenes["scenes<br/>tudo que é 3D"]
  components["components<br/>controles e painéis"]
  content["content<br/>textos, missões e exemplos"]
  app["app<br/>rotas e metadados"]

  engines --> constants
  lib --> constants
  hooks --> engines
  hooks --> lib
  scenes --> engines
  scenes --> lib
  components --> hooks
  components --> scenes
  components --> content
  content --> components
  app --> components
  app --> content
```

As setas dizem quem usa quem. O ESLint recusa imports que contrariem as regras da tabela. Tipos são livres, porque
somem no build. As abas em `content` usam as peças de `components/lesson`, e os componentes leem a lista de lições.

| Pasta de `src` | O que guarda | O que não pode usar |
|---|---|---|
| `constants` | Valores fixos, um arquivo por tema | Nenhum outro módulo |
| `engines/<tema>` | Motores das simulações, com testes ao lado | React, three.js e tudo menos `constants` |
| `messages/<idioma>` | Textos em JSON, um arquivo por tema. Mesmas chaves nos dois idiomas | |
| `i18n` | Liga o `next-intl` ao idioma do endereço e monta os metadados | `components`, `scenes`, `app` |
| `lib` | Progresso e animação do mapa no `localStorage`, leitura das cores e endereço por idioma | `hooks`, `scenes`, `components`, `app` |
| `hooks` | Todos os hooks: laço de animação, preferências e a ligação de cada motor com o React | three.js, `scenes`, `components`, `app` |
| `scenes/shared` | Peças 3D comuns: dispositivos, cabos, câmera, luz, rótulos | `hooks`, `components`, `app` |
| `scenes/journey` | Cena das jornadas: um mapa por jornada, câmera e efeitos | Idem |
| `scenes/lessons` | Palco de cada lição. Posições e medidas ficam em `layouts` | Idem |
| `content` | `journeys.ts`, `lessons.ts` (ordem, resumos e missões) e, por tema, abas, tabelas e exemplos | three.js, `hooks`, `scenes`, `app` |
| `components/<tema>` | Controles e painéis de cada lição. `lesson` tem as peças comuns | three.js e `app` |
| `styles` | `colors.css` (a paleta), `components.css` e `globals.css` | |
| `app` | Rotas, em `[locale]`, e a página 404 | |

Fora de `src`, as imagens ficam em `public/images` e os testes no navegador, em `e2e`.

Os temas têm o mesmo nome em todas as pastas:

| Lição | Rota | Tema no código |
|---|---|---|
| Aplicação | `/licoes/aplicacao` | `application` |
| Transporte | `/licoes/transporte` | `transport` |
| Rede | `/licoes/rede` | `routing` |
| Enlace | `/licoes/enlace` | `link` |
| Física | `/licoes/fisica` | `signal` |
| Segurança | `/licoes/seguranca` | `security` |
| Destino | `/licoes/destino` | `arrival` |
| Todas, no ping | `/ping/...` | `ping` |
| Todas, no Wi-Fi | `/wifi/...` | `wifi` |
| Todas, no e-mail | `/email/...` | `email` |
| Todas, na voz | `/voz/...` | `voice` |
| Todas, no vídeo | `/video/...` | `video` |
| Todas, na VPN | `/vpn/...` | `vpn` |

`content/journeys.ts` lista as jornadas. Cada uma tem suas paradas e um endereço: `/`, `/ping`, `/wifi`, `/email`, `/voz`,
`/video` ou `/vpn`. Cada parada tem lição própria, em `/<jornada>/<camada>`.

## Idiomas

O português fica em `/ping`, e o inglês, em `/en/ping`. As duas páginas são geradas no build. Os componentes leem os textos com
`useTranslations("tema.grupo")`, e os links internos usam `LocaleLink`. O motivo está na
[decisão 0022](adr/0022-idiomas-no-endereco.md), e o jeito de escrever, em [desenvolvimento](desenvolvimento.md#textos).

## Cores

`src/styles/colors.css` é o único lugar com valores de cor. O resto do código usa o nome:

- no DOM, por classes do Tailwind (`bg-danger`) ou por `cssColor("danger")`;
- nas cenas, por `PALETTE`, que lê os valores do CSS quando a cena carrega.

## Como a jornada se comporta

1. A parada atual é um estado: a seção que cruza o meio da tela, medida por `useActiveStop`. Clicar no menu só
   rola a página, então clique, roda do mouse e teclado chegam ao mesmo resultado. O endereço acompanha.
2. Se a rolagem termina entre duas seções, `useSettledScroll` completa o caminho na direção em que o leitor ia.
3. `maps/<jornada>.ts` diz, para cada parada, onde a câmera olha, o trajeto do pacote, os dispositivos em destaque e o
   efeito em cena.
4. `Director.tsx` leva a câmera até a tomada da parada. É a única peça que mexe nela, e reserva a área coberta
   pelo texto. O caminho vem de `flight.ts`: a câmera se afasta, mostra o mapa e se aproxima do novo lugar.
   Para outra jornada, ela também gira e viaja até o mapa ao lado. A cena fica no layout de `app/[locale]/(mapa)`, por isso
   sobrevive à troca de página. O motivo está na [decisão 0019](adr/0019-um-mundo-com-quatro-mapas.md).
5. `Packet.tsx` recomeça a viagem do pacote a cada parada e a repete. `timeline.ts` calcula onde ele está a partir
   do tempo, sem depender da rolagem. Na tela inicial, ele vai do computador ao servidor.
6. `LabelProjector.tsx` mantém o nome de cada aparelho sobre uma haste e acende o de onde o pacote está. `labels.ts`, em
   `scenes/shared`, calcula a posição: a placa não sai da tela e sobe para não cobrir o pacote nem outra placa. Os
   simuladores usam as mesmas legendas: cada peça de `devices.tsx` informa o próprio topo, e `AnchorProjector.tsx`
   encaixa a haste nele.

## Como um simulador se comporta

```mermaid
sequenceDiagram
  participant L as useAnimationLoop
  participant M as Motor
  participant C as Cena 3D
  participant P as Painéis
  loop a cada quadro
    L->>M: avança o tempo
    C->>M: lê as posições
  end
  loop cerca de 12 vezes por segundo
    L->>P: atualiza com o estado atual
  end
  P->>M: aplica o que a pessoa mudou
```

- **O motor manda.** A cena e os painéis só mostram o estado dele. Nenhuma regra de protocolo fica na
  interface.
- **Dois ritmos.** A cena lê o motor em todos os quadros. Os painéis se atualizam a cada 80 ms, o bastante
  para ler e barato para o React. Ao abrir o pacote, em Destino, não há laço:
  a tela só muda quando a pessoa decide algo.
- **Sem saltos.** Se o navegador travar, cada passo avança no máximo 0,1 s.
- **Sorte reproduzível.** Ruído e perdas vêm de geradores com semente, então os testes podem repetir um caso.
- **Missões.** O componente da lição observa o estado e chama `completeMission`. O progresso vai para o
  `localStorage` e aparece em outras abas abertas.

## Quando algo falta

| Situação | O que acontece |
|---|---|
| Movimento reduzido no sistema | As simulações contínuas e as visitas da Aplicação começam pausadas. Em Enlace e Destino, o movimento é quase imediato. A jornada anima do mesmo jeito, até o leitor usar o botão de pausa do mapa |
| WebGL indisponível | A cena some, com um aviso no lugar dela nas lições. Textos, controles e missões continuam |
| O navegador toma os gráficos de uma cena aberta | O canvas, que ficaria branco, é escondido. Se os gráficos não voltam em 1 s, um canvas novo assume, e a simulação segue de onde estava |
| JavaScript ainda carregando | O texto já pode ser lido. Os controles ficam inertes até responderem |
| `localStorage` bloqueado | O progresso e a escolha de parar o mapa valem só para aquela visita |
| Tela estreita | A lição vira uma coluna, e arrastar a cena não gira a câmera, para não prender a rolagem |

## Acessibilidade

- Os rótulos sobre a cena são elementos HTML, e os que têm ação são botões.
- O canvas fica fora da leitura de tela. O mesmo estado aparece em texto nos painéis, com avisos nas mudanças
  importantes.
- Os testes no navegador passam o axe (WCAG 2.2 AA e boas práticas) em todas as lições, no desktop e no celular.
