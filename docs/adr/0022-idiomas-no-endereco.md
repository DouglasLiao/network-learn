# 0022. O idioma fica no endereço, e os textos, em JSON

- **Situação:** aceita
- **Data:** 24/12/2026

## Contexto

O site passa a existir em português e em inglês. Os textos estavam espalhados por conteúdo, componentes, motores, constantes
e cenas. As páginas são estáticas, e links em português já foram compartilhados.

## Decisão

- **Endereço:** o português fica sem prefixo (`/ping`), e o inglês, em `/en/ping`. As páginas moram em `app/[locale]`, e o
  `next.config.ts` reescreve o endereço sem prefixo para `/pt-BR`. Não há proxy, então nada roda a cada visita.
- **Idioma do link vale.** O site não redireciona pelo idioma do navegador. O seletor é um par de links.
- **Textos:** `src/messages/<idioma>/<tema>.json`, lidos com `next-intl`. O português é a referência dos tipos, então uma
  chave que não existe quebra a verificação. Um teste recusa chave, valor ou marcação que só um idioma tenha.
- **Peso:** o navegador recebe só `common`. Cada lição tem um arquivo com `tabs`, que fica no servidor, e `lab`, que vai ao
  navegador só naquela lição. O mapa recebe `maps`.
- **Código sem texto:** paradas, jornadas e motores guardam identificadores. O componente escreve a frase.

## Consequências

- Todo link interno usa `LocaleLink`. Com o `Link` do Next, quem lê em inglês cairia no português.
- Trocar de idioma abre um documento novo. A parada continua, mas a simulação recomeça. O seletor usa `<a>`, e não o `Link` do
  Next: um roteador que já viu os dois idiomas toma `/ping` pela página inicial de um idioma "ping" e pede ao servidor o que
  não existe.
- A página 404 é um arquivo só para todos os endereços (`global-not-found.tsx`, ainda experimental no Next). O HTML sai em
  português, e o navegador troca o idioma.
