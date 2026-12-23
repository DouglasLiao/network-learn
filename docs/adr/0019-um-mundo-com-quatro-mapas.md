# 0019. Um mundo só, com um mapa por jornada

- **Situação:** aceita
- **Data:** 23/12/2026

## Contexto

As jornadas dividiam o mesmo mapa, e cada página criava a própria cena. Trocar de jornada parecia só trocar o texto. O
pedido foi que cada uma tivesse lugar, cores e animações próprios, e que a troca fosse um movimento em 3D até lá. Uma
cena que nasce e morre com a página não consegue atravessar de uma para outra.

## Decisão

A cena fica num layout comum, em `src/app/(jornadas)`, que sobrevive à troca de página. Os mapas estão todos nela, lado
a lado, na ordem do menu. Cada página avisa qual parada mostrar.

Entre duas jornadas, a câmera se afasta, gira e segue para o lado. Quem anda, na verdade, é o mundo: a câmera, a luz e as
sombras ficam perto da origem.

Cada mapa é um arquivo de dados em `src/scenes/journey/maps`: dispositivos, cabos, chão, cores e tomadas.

## Consequências

- Continua valendo a [decisão 0018](0018-uma-pagina-por-jornada.md): cada jornada tem endereço próprio.
- Uma jornada mais adiante no menu fica à direita. Voltar para uma anterior leva a câmera para a esquerda.
- Os mapas distantes ficam ocultos, então a cena parada custa o mesmo que antes.
- Criar uma jornada passa a exigir um mapa e quatro cores, além das paradas.
- As lições seguem com as cores de sempre, porque são compartilhadas entre as jornadas.
