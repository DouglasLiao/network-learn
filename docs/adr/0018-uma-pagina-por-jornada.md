# 0018. Uma página por jornada

- **Situação:** aceita. A parte sobre repetir simuladores foi substituída pela [0020](0020-licoes-proprias-em-cada-jornada.md)
- **Data:** 23/12/2026

## Contexto

O site contava uma só história: abrir uma página. Outros pacotes ensinam coisas que ela não mostra. O ping, por
exemplo, não usa transporte nem aplicação. A ideia inicial era um seletor que trocasse o cenário dentro da mesma tela.

## Decisão

Cada jornada tem endereço próprio: `/` e `/ping`. O seletor da tela inicial é um par de links. As lições do ping ficam em
`/ping/<camada>`, para que "Próxima lição" e "Jornada" sigam no mesmo caminho.

Só ganha simulador próprio a camada em que o conceito muda. As outras repetem o simulador, as abas e as missões da
jornada padrão, e a página aponta a original como canônica.

## Consequências

- O site segue estático, e uma jornada pode ser compartilhada por link.
- Criar uma jornada é escrever as paradas e as tomadas. O mapa, o menu e a página de lição já servem.
- Missões repetidas contam nas duas jornadas, porque têm o mesmo identificador.
- O Next.js pode manter a página anterior no documento, escondida. Por isso os ids das paradas não se repetem entre
  jornadas: `rede` e `ping-rede`.
