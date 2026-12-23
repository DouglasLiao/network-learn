# 0005. Motores de simulação sem React

- **Situação:** aceita
- **Data:** 23/12/2026

## Contexto

Os simuladores ensinam protocolos. Um erro de regra ensina errado, e regras misturadas à interface são difíceis de
testar.

## Decisão

Cada lição tem um motor em `src/engines/<tema>`, sem React nem three.js, com testes ao lado. A cena e os painéis apenas
mostram o estado dele. A aleatoriedade usa semente.

## Consequências

- As regras são testadas sem navegador, em pouco tempo, e casos raros podem ser repetidos.
- A animação mostra o que a simulação fez, e não uma sequência pronta.
- A cena lê o motor a cada quadro e os painéis em ritmo menor. Isso exige cuidado para não mudar o motor durante
  a renderização do React.
