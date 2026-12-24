# 0021. O fundo do simulador tem a cor da jornada

- **Situação:** aceita
- **Data:** 23/12/2026

## Contexto

Pela [decisão 0019](0019-um-mundo-com-quatro-mapas.md), as lições usavam as mesmas cores em todas as jornadas. Ao sair do
mapa para o simulador, perdia-se a referência de onde se está, ainda mais agora que o menu leva direto de uma jornada a
outra.

## Decisão

O fundo do simulador é o do mapa da jornada. A cor fica em `ground`, em `src/content/journeys.ts`, e vale para os dois. Na
lição, a cena 3D é transparente e a página pinta o fundo.

## Consequências

- Isto substitui só o último item da decisão 0019. O chão, os aparelhos, os pacotes e a legenda seguem iguais em todas as
  lições, porque ali a cor tem significado.
- Nenhuma cor nova foi criada.
- A jornada Página continua com o fundo de antes, que já era o do seu mapa.
