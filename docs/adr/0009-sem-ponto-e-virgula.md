# 0009. Código sem ponto e vírgula

- **Situação:** aceita
- **Data:** 23/12/2026

## Contexto

O código usava ponto e vírgula, e a preferência do autor é não usar. A regra `semi` do próprio ESLint está
obsoleta.

## Decisão

Remover os pontos e vírgulas e exigir isso com `@stylistic/eslint-plugin`, em instruções e em membros de tipos.

## Consequências

- O lint recusa ponto e vírgula, e `npx eslint . --fix` corrige.
- Uma linha que começa com `(` ou `[` pode se juntar à anterior; a regra aponta esses casos.
- A mudança foi conferida comparando a árvore sintática dos arquivos: só a pontuação mudou.
