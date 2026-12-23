# 0001. Ordem do Kurose, profundidade do Forouzan

- **Situação:** aceita
- **Data:** 23/12/2026

## Contexto

Os dois livros-base ensinam em sentidos opostos. O Kurose vai da aplicação ao enlace e não tem um capítulo de
camada física. O Forouzan sobe da física à aplicação, com mais detalhe por camada. Os dois são protegidos por
direitos autorais.

## Decisão

As lições seguem a ordem do Kurose: Aplicação, Transporte, Rede, Enlace e Física. Depois vêm Segurança e Destino,
que fecha o ciclo no servidor. O Forouzan dá o detalhe, sobretudo da física. Textos, exemplos e desenhos são
próprios, e os PDFs ficam fora do Git e das imagens Docker.

## Consequências

- O leitor parte do que conhece, uma página abrindo, e desce até o sinal no cabo.
- Quem estuda pelo Forouzan encontra as lições em outra ordem. O [mapa da literatura](../literatura.md) faz a ponte.
- O que mudou desde 2013, como o TLS 1.3, precisa de fontes mais novas que os livros.
