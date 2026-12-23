# 0011. Controles inertes até a página responder

- **Situação:** aceita
- **Data:** 23/12/2026

## Contexto

A página chega pronta do servidor, antes de o JavaScript carregar. Nesse intervalo, uma mudança num controle se
perdia. Na lição de Rede, a tela chegava a mostrar um enlace no seletor e outro no botão. O defeito foi achado por um
teste que falhava de vez em quando.

## Decisão

O `LabLayout` marca controles e painéis da simulação com `inert` até o React assumir a página. O texto da lição fica
livre desde o início.

## Consequências

- O que a tela mostra é sempre o que está sendo simulado.
- Em conexão lenta, os controles demoram a responder, sem indicação visual.
- Sem JavaScript, os controles nunca respondem. O texto da primeira aba continua legível.
