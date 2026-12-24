# 0020. Lições próprias em cada jornada

- **Situação:** aceita. Substitui, na [decisão 0018](0018-uma-pagina-por-jornada.md), a parte sobre repetir simuladores
- **Data:** 23/12/2026

## Contexto

Nas jornadas além da página, só as camadas em que o conceito mudava tinham simulador próprio. As outras 19 paradas
abriam o da página. Quem estava no caminho de um e-mail e tocava em Segurança caía num firewall de empresa, sem e-mail
nenhum à vista. A parada prometia um assunto, e o simulador ensinava outro.

## Decisão

Toda parada com simulador tem o seu, com experimento, abas e missões sobre o assunto da jornada. Nenhum repete o de
outra parada: o Enlace do ping ensina ARP, não o switch, que já é da página.

O topo da lição troca os botões "Ver no ping", "Ver na voz" por um menu só, "Outras jornadas", porque a mesma camada
passa a existir em quase todas.

## Consequências

- Cada missão pertence a uma só lição. O progresso de uma jornada não conta mais em outra.
- Some o `alternates.canonical`, que apontava a lição original.
- Uma jornada nova custa mais: cada parada pede motor, cena e textos. Uma parada pode continuar sem simulador, como
  Pilha, no ping.
- Os motores e as peças de um tema ainda podem ser usados por outro. O que não se repete é o experimento.
