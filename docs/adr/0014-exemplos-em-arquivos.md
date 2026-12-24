# 0014. Exemplos das lições em arquivos próprios

- **Situação:** aceita
- **Data:** 23/12/2026

## Contexto

Os scripts em Python e os comandos eram textos dentro do código das páginas. O editor não os reconhecia, não podiam
ser executados e exigiam caracteres de escape.

## Decisão

Cada exemplo é um arquivo de verdade, em `src/content/<tema>/examples`. O Turbopack o importa como texto, e a lição
mostra exatamente o que está no arquivo. Os scripts têm funções pequenas, constantes no topo e um `main`.

## Consequências

- O exemplo mostrado é o mesmo que foi executado. Rodar é `python <arquivo>`, sem instalar nada.
- Ficaram mais longos que as versões soltas. Em troca, mostram como organizar um script.
- Com o site em dois idiomas, cada exemplo tem uma versão em `examples/pt-BR` e outra em `examples/en`, e as duas são
  executadas antes de publicar.
- Alguns acessam sites reais, então ficam fora dos testes automáticos.
