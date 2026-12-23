# 0006. Texto e controles em HTML, sobre a cena

- **Situação:** aceita
- **Data:** 23/12/2026

## Contexto

Texto desenhado dentro do WebGL não usa as fontes da página, não é lido por leitores de tela e não recebe foco. E o
WebGL pode falhar ou não existir.

## Decisão

Rótulos, custos e controles são elementos HTML, posicionados sobre a cena a cada quadro. O canvas fica fora da
leitura de tela. Se a cena falhar, ela some e o resto da lição continua.

## Consequências

- Teclado, leitor de tela e zoom de texto funcionam.
- Todo estado importante precisa aparecer também em texto, fora da cena.
- Os rótulos não ficam atrás de objetos 3D, então as posições precisam evitar sobreposição.
