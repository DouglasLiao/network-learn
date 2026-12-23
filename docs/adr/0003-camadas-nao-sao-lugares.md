# 0003. Cada parada define uma tomada

- **Situação:** aceita
- **Data:** 23/12/2026

## Contexto

O esqueleto inicial movia o pacote de um dispositivo a outro conforme a rolagem. Isso não serve para ensinar
camadas: Aplicação, Transporte e Rede acontecem todas dentro do computador, antes de o pacote sair.

## Decisão

Cada parada define uma tomada: para onde a câmera olha, o trajeto do pacote, os dispositivos em destaque e o efeito
em cena. As tomadas são dados, em `src/components/scene/shots.ts`. Os cabeçalhos em volta do pacote mostram o
encapsulamento.

## Consequências

- Várias lições podem acontecer no mesmo lugar sem parecerem iguais.
- Uma parada nova é uma entrada de dados, sem mexer na câmera.
- Só `Director.tsx` move a câmera da jornada, para não haver disputa.
