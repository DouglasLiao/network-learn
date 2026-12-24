# Tradução

O site terá português (`pt-BR`, o padrão) e inglês (`en`), com `next-intl` e um seletor no topo direito.

[`textos.json`](textos.json) lista os textos que o leitor vê, com arquivo, linha, camada, tema, tipo e situação. É uma
fotografia do commit `2e8a731`: serve para planejar e conferir a troca, e sai do repositório quando ela terminar.

- **traduzir:** 5.502 textos, 4.622 diferentes, cerca de 38 mil palavras, em 301 arquivos.
- **revisar:** 689 textos curtos, quase todos siglas, endereços, comandos e medidas (`TCP`, `RCPT TO`, `50 ms`). A maior
  parte fica igual nos dois idiomas.

A lista saiu da leitura automática do código. Um texto pode ter escapado, por isso a conferência final é na tela.

## Onde estão

| Camada | Textos | Palavras | Com variável | Arquivos |
|---|---|---|---|---|
| `content` (paradas, abas, tabelas, missões, guia) | 2.833 | 24.759 | 0 | 59 |
| `components` (controles, painéis, descrições) | 1.666 | 8.455 | 218 | 144 |
| `engines` (o que cada passo da simulação conta) | 353 | 2.425 | 93 | 18 |
| `constants` (nomes de lugares, opções, avisos) | 458 | 1.349 | 5 | 15 |
| `app` (título e descrição das páginas) | 86 | 1.062 | 0 | 45 |
| `scenes` (legendas dos aparelhos, câmera) | 96 | 200 | 3 | 18 |
| `hooks` | 10 | 23 | 0 | 2 |

| Jornada | Textos | Palavras |
|---|---|---|
| Página (sete lições) | 1.268 | 8.402 |
| Ping | 692 | 5.102 |
| Wi-Fi | 662 | 4.991 |
| E-mail | 738 | 4.927 |
| VPN | 682 | 4.790 |
| Voz | 687 | 4.724 |
| Vídeo | 559 | 3.927 |
| Comum (jornadas, guia, menus, rodapé, 404) | 214 | 1.410 |

## O que não se resolve só trocando o texto por uma chave

1. **Motores com texto.** Dezoito arquivos de `engines` e quinze de `constants` montam frases em português. Eles não podem
   usar React, então passam a devolver uma chave e os valores, e o componente escreve a frase. 23 testes de motores têm
   texto em português e precisam ser revistos.
2. **Números.** Há mais de 20 pontos com `toLocaleString("pt-BR")`, e medidas escritas à mão, como "1,5 MB" e "1.000 km".
3. **Plural.** Cerca de dez frases escolhem entre singular e plural no código. Passam a usar o plural do ICU.
4. **Frases em pedaços.** Textos com `<strong>` ou `<code>` no meio viram uma mensagem só, com marcação, porque a ordem das
   palavras muda.
5. **Texto usado como identificador.** O menu "Outras jornadas" acha a mesma camada pelo nome ("Rede"). Passa a usar um id.
   O campo `short` ("no ping", "na voz") só funciona em português.
6. **Exemplos de código.** São 54 arquivos `.py`, `.sh` e `.ts`, fora da lista, com comentários e saídas em português.
   Cada um precisa de uma versão em inglês, executada antes de publicar.
7. **Imagem de compartilhamento.** `share.png` tem o título desenhado. O inglês precisa da sua.
8. **Peso.** Por padrão, o `next-intl` manda todas as mensagens a toda página. Cada página deve levar só as da sua lição.
9. **Largura.** Placas dos aparelhos, botões e abas foram medidos em português. É preciso conferir tudo em inglês.

## Plano

1. **Base (feita):** `next-intl`, rotas, seletor, títulos das páginas e os textos comuns.
2. **Jornada da página (feita):** introdução e sete lições, com exemplos. Os textos das paradas, as missões e os nomes no
   mapa já estão nos dois idiomas em todas as jornadas.
3. **Ping, Wi-Fi, E-mail, Voz, Vídeo e VPN**, uma por etapa.
4. **Conferência:** um teste que recusa chave sem tradução e texto solto no código, e a suíte do navegador nos dois idiomas.

As escolhas estão na [decisão 0022](../adr/0022-idiomas-no-endereco.md).
