# 0016. Jornada: a parada é um estado, escolhido por clique ou rolagem

- **Situação:** aceita; o quadro parado com movimento reduzido saiu na [0017](0017-jornada-sempre-animada.md)
- **Data:** 23/12/2026

## Contexto

A cena era calculada pela posição exata da rolagem, com o GSAP ScrollTrigger. O clique no menu parava no começo da
seção, com o pacote ainda na origem, e o trajeto só aparecia para quem continuasse rolando. Quem rolava podia parar
no meio de dois quadros, e o endereço da página não acompanhava.

## Decisão

A parada atual é um estado, e clique, roda do mouse e teclado apenas o escolhem. Ao entrar numa parada, a cena toca
sempre a mesma animação, que depende do tempo, e não da rolagem. Uma rolagem que termina entre duas seções é
completada na direção em que ia.

O encaixe nativo do CSS (`scroll-snap`) foi testado e descartado: no Chrome, cada toque da roda do mouse era desfeito,
e não se saía do início.

## Consequências

- Clicar e rolar dão o mesmo resultado, e recarregar a página mantém a parada.
- Entre duas paradas, a câmera se afasta, mostra o mapa e se aproxima do novo lugar, por clique ou por rolagem.
- O pacote está sempre em movimento, inclusive na tela inicial. Quem pede movimento reduzido vê um quadro parado, sem
  encaixe.
- Não dá mais para avançar e voltar o trajeto aos poucos com a rolagem.
- O GSAP deixou de ser usado e saiu das dependências.
