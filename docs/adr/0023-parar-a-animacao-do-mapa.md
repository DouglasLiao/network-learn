# 0023. Um botão para parar a animação do mapa

- **Situação:** aceita
- **Data:** 24/12/2026
- **Completa:** a [0017](0017-jornada-sempre-animada.md), que deixou esta saída prevista

## Contexto

A jornada anima sempre, e quem se incomoda com movimento não tinha como parar.

## Decisão

Um botão de pausa fica sobre o mapa, em todas as jornadas. A animação continua ligada por padrão, sem consultar o sistema.

Com ela desligada, o pacote e os efeitos congelam, e a câmera corta direto para a parada nova, sem voo. A cena continua
sendo desenhada. A escolha fica no `localStorage`, porque trocar de idioma abre um documento novo.

## Consequências

- Os efeitos do mapa seguem o relógio da cena, que `StillClock` segura. Um efeito novo com tempo próprio não pararia.
- O pacote parado precisa aparecer. Pego entre duas viagens, ou numa parada nova, ele espera no fim do trajeto.
- Os simuladores não mudam: têm a própria pausa e respeitam a preferência do sistema.
