# Arquitetura

O site é estático. Todas as páginas são geradas no build, e as simulações rodam no navegador de quem usa.

## Visão geral

```mermaid
flowchart LR
  conteudo["src/content/lessons.ts<br/>textos, ordem e missões"]
  jornada["Jornada<br/>/"]
  licao["Simulador<br/>/licoes/..."]
  cena["src/components/scene<br/>dispositivos, câmera e tomadas"]
  motor["src/lib/&lt;tema&gt;<br/>motor da simulação"]
  progresso["src/lib/progress.ts<br/>localStorage"]

  conteudo --> jornada
  conteudo --> licao
  cena --> jornada
  cena --> licao
  motor --> licao
  licao -- missão cumprida --> progresso
  progresso --> jornada
  progresso --> licao
```

| Pasta | Responsabilidade |
|---|---|
| `src/app` | Rotas, metadados e o texto das abas de cada lição (`content.tsx`) |
| `src/content` | Dados da jornada: ordem, resumos, cabeçalhos presentes e missões |
| `src/lib` | Motores das simulações, com testes ao lado. Não usam React nem three.js |
| `src/components/scene` | Peças 3D comuns: dispositivos, cabos, pacotes, luz e paleta |
| `src/components/journey` | Ligação entre a rolagem e a cena, e a navegação entre lições |
| `src/components/lesson` | Peças comuns dos simuladores: página, grade, palco, abas e missões |
| `src/components/<tema>` | Palco, controles e painéis de cada lição |
| `e2e` | Testes no navegador |

## Como a jornada se comporta

1. O GSAP ScrollTrigger mede quanto de cada seção já passou. A soma é a posição na jornada: 0 no início, 1,5
   no meio da primeira lição.
2. Essa posição fica numa ref, fora do estado do React, porque muda a cada movimento da rolagem.
3. A cada quadro, `Director.tsx` suaviza a posição e move a câmera. É a única peça que mexe nela, e reserva a
   área coberta pelo texto.
4. `shots.ts` diz, para cada parada, onde a câmera olha, o trajeto do pacote, os dispositivos em destaque e o
   efeito em cena. Entre duas paradas, os valores são interpolados.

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
  para ler e barato para o React. Destino não usa esse laço: só muda quando a pessoa
  decide algo.
- **Sem saltos.** Se o navegador travar, cada passo avança no máximo 0,1 s.
- **Sorte reproduzível.** Ruído e perdas vêm de geradores com semente, então os testes podem repetir um caso.
- **Missões.** O componente da lição observa o estado e chama `completeMission`. O progresso vai para o
  `localStorage` e aparece em outras abas abertas.

## Quando algo falta

| Situação | O que acontece |
|---|---|
| Movimento reduzido no sistema | As simulações contínuas e as visitas da Aplicação começam pausadas. Em Enlace e Destino, o movimento é quase imediato. A jornada mostra um quadro parado por parada |
| WebGL indisponível | A cena some, mas textos, controles e missões continuam |
| JavaScript ainda carregando | O texto já pode ser lido. Os controles ficam inertes até responderem |
| `localStorage` bloqueado | O progresso vale só para aquela visita |
| Tela estreita | A lição vira uma coluna, e arrastar a cena não gira a câmera, para não prender a rolagem |

## Acessibilidade

- Os rótulos sobre a cena são elementos HTML, e os que têm ação são botões.
- O canvas fica fora da leitura de tela. O mesmo estado aparece em texto nos painéis, com avisos nas mudanças
  importantes.
- Os testes no navegador passam o axe (WCAG 2.2 AA e boas práticas) em todas as lições, no desktop e no celular.
