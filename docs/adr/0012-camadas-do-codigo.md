# 0012. Código em camadas, com dependências num só sentido

- **Situação:** aceita
- **Data:** 23/12/2026

## Contexto

Com sete lições prontas, a pasta de componentes misturava interface, cenas 3D, hooks, constantes e textos. Os
motores ficavam junto dos utilitários, e o mesmo tema tinha nomes diferentes em cada pasta.

## Decisão

Cada tipo de código tem sua pasta em `src`: `constants`, `engines`, `lib`, `hooks`, `scenes`, `content`, `components`,
`styles` e `app`. Os temas têm o mesmo nome em todas. As dependências seguem um só sentido, conferido pelo ESLint;
só tipos podem ser importados de qualquer lugar.

As constantes ficam em um arquivo por tema, e não em um único. Um arquivo só teria mais de cem valores sem relação
entre si, e toda mudança passaria por ele. Posições e medidas de uma cena ficam no arquivo de layout dela.

## Consequências

- O lugar de um arquivo novo é previsível, e um import no sentido errado falha no lint.
- Os motores e os hooks podem ser testados sem abrir uma cena.
- Uma lição se espalha por várias pastas. O nome comum do tema ajuda a achar as partes.
