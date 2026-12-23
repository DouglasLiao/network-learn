# 0017. Jornada sempre animada

- **Situação:** aceita
- **Data:** 23/12/2026
- **Substitui:** o quadro parado com movimento reduzido, da [0016](0016-parada-como-estado.md)

## Contexto

A jornada trocava as animações por quadros parados quando o sistema pedia menos movimento. No Windows, essa opção é
"Efeitos de animação", que muita gente desliga por desempenho. Para essas pessoas, o mapa pulava de um quadro a outro
e o pacote não andava. Um botão para ligar as animações foi testado e descartado, para manter a tela inicial simples.

## Decisão

A jornada anima sempre, sem consultar o sistema. Os simuladores continuam respeitando a preferência.

## Consequências

- Todos veem o pacote e o zoom do mapa, que são parte da explicação.
- Quem sente enjoo ou tontura com movimento não tem como pausar a jornada. Se isso incomodar alguém, a saída é
  voltar a respeitar o sistema ou oferecer um botão de pausa.
