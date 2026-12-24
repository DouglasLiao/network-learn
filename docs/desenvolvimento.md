# Desenvolvimento

Tudo roda em Docker com Compose v2. Com GNU Make, `make help` lista os atalhos.

## Comandos

| Tarefa | Make | Docker Compose |
|---|---|---|
| Desenvolver, `localhost:3000` | `make dev` | `docker compose up --build dev` |
| Lint | `make lint` | `docker compose run --rm tools npm run lint` |
| Tipos | `make typecheck` | `docker compose run --rm tools npm run typecheck` |
| Testes dos motores | `make test` | `docker compose run --rm tools npm test` |
| Testes no navegador | `make e2e` | `docker compose --profile e2e up --build --exit-code-from e2e e2e` |
| Produção local, `localhost:8080` | `make web` | `docker compose --profile web up --build web` |
| Tudo antes de concluir | `make check` | Lint, tipos e os dois tipos de teste, acima |
| Derrubar | `make down` | `docker compose --profile tools --profile web --profile e2e down` |

Edições em `src`, `public` e `next.config.ts` chegam sozinhas ao servidor de desenvolvimento, em cerca de um
segundo. O container verifica os arquivos a cada 500 ms; `WATCHPACK_POLLING` muda esse intervalo, em milissegundos.
O `make dev` também reconstrói a imagem quando o `package-lock.json` muda.

**Uma página que existe dá 404?** O servidor de desenvolvimento às vezes não percebe uma pasta de rota nova, sobretudo depois
de criar várias ou de trocar de branch. Reinicie-o, para que releia todas: `docker compose restart dev`. O build de
produção não tem esse problema.

Se as portas estiverem ocupadas, defina `DEV_PORT` ou `WEB_PORT`. Elas só respondem neste computador. Para abrir o site no
celular, tire o `127.0.0.1:` da porta em `compose.yaml` enquanto testa.

Depois de mudar dependências, reconstrua a imagem de ferramentas: `docker compose --profile tools build tools`.

## Testes

- **Motores** (`src/engines/**/*.test.ts`, Vitest): conferem o comportamento dos protocolos. As taxas de erro da
  Física, por exemplo, são comparadas com a teoria.
- **Paleta** (`src/styles/colors.test.ts`, Vitest): confere a regra das cores, abaixo.
- **Navegador** (`e2e/`, Playwright): cumprem as três missões de cada lição e percorrem a jornada, contra a
  imagem de produção. Também cobrem a página 404, a falta de WebGL e a acessibilidade. Um erro
  no console ou um aviso do three.js também reprova o teste.

Os testes no navegador não usam esperas fixas: cada passo aguarda algo visível na tela. Se um falhar, o rastro
da execução fica em `test-results/` e abre com `npx playwright show-trace <arquivo>`.

Para testar um site já publicado:

```bash
docker compose run --rm --no-deps -e BASE_URL=https://endereco e2e
```

## Convenções

- Código e comentários em inglês. Tudo o que o leitor vê, em português.
- Sem ponto e vírgula. O ESLint exige, e `npx eslint . --fix` corrige.
- Cada tipo de código tem sua pasta, e as dependências seguem um só sentido (ver [Arquitetura](arquitetura.md)).
- Regras de protocolo ficam em `src/engines`, com testes. A interface só mostra.
- Valores fixos ficam em `src/constants/<tema>.ts`, com nome e unidade. Medidas de uma cena ficam no layout dela.
- Hooks ficam em `src/hooks`, um por arquivo.
- Se dois lugares precisam da mesma coisa, ela vira uma peça comum. Uma só vez, fica onde está.
- Textos simples e próprios. Quando o simulador se afasta da realidade, a lição avisa em "O que o simulador
  simplifica".
- Nomes, endereços IP e domínios fictícios usam as faixas reservadas para exemplos.
- Antes de usar uma API do Next.js, leia o guia em `node_modules/next/dist/docs/`. A versão instalada tem
  diferenças em relação às anteriores (ver [AGENTS.md](../AGENTS.md)).

## Cores

Nenhuma cor é escrita fora de `src/styles/colors.css`. O lint e os testes recusam. Para incluir uma:

1. Veja se alguma já cumpre o papel. Se o valor existir com outro papel, crie um apelido com `var()`.
2. Declare a cor nesse arquivo, embaixo de um comentário que diga onde é usada e por que é necessária.
3. Acrescente o nome em `COLOR_TOKENS`, em `src/constants/colors.ts`.
4. Informe a cor e o motivo na descrição da mudança.

Cores de gráficos precisam ser comparadas com as outras do grupo quanto a contraste e daltonismo.

## Exemplos em Python

Ficam em `src/content/<tema>/examples/<idioma>` e aparecem na lição como estão no arquivo. Use só a biblioteca padrão, funções
pequenas, constantes no topo e linhas curtas. Os comentários ao lado de cada `print` mostram a saída, então execute
antes de concluir: `python src/content/routing/examples/pt-BR/prefixo_mais_longo.py`.
As duas versões fazem a mesma coisa; mudam os nomes, os comentários e a saída.

O `index.ts` da pasta junta os arquivos em `EXAMPLES[idioma]`. Na aba, use `<CodeBlock {...examples.id} />`. Ele mostra um cartão com o nome e o número de
linhas, e o código abre numa janela, com linhas numeradas e o botão de copiar. Um teste confere se o nome é o do arquivo
importado.

## Textos

Cada lição tem um arquivo por idioma, `src/messages/<idioma>/<lição>.json`, com duas partes: `tabs`, lida só no servidor, e
`lab`, que vai ao navegador com o simulador.

- Motores, constantes e palcos guardam ids. O componente escreve a frase: ``t(`legend.${id}`)``.
- Uma frase é uma mensagem só, mesmo com negrito ou código no meio (`t.rich` com `TAGS`, de `src/content/rich.tsx`).
- Plural e números ficam com o ICU. Em português, o zero cai no singular: escreva `=0 {# reenvios}`.
- O que serve a duas ou mais lições de uma jornada fica em `<jornada>-shared.json`, que acompanha todas elas.
- Arquivo novo entra em `FILES`, em `src/i18n/messages.ts`. Texto que falta quebra o build.

## Criar uma lição

1. Escreva o motor em `src/engines/<tema>`, sem React, com testes, e os valores fixos em `src/constants/<tema>.ts`.
2. Em `src/content/lessons.ts`, acrescente a parada, com cor, cabeçalhos, rota e três missões. Os textos dela vão em
   `stops.json`, e os nomes no mapa, em `maps.json`. Se o
   identificador for novo, inclua-o em `StopId` e no tipo de `href`.
3. Em `src/scenes/journey/maps/<jornada>.ts`, defina a tomada: câmera, trajeto do pacote e destaques.
4. Em `src/scenes/lessons`, crie o palco com `FreeCameraStage` e `StageLabels`, e o layout em `layouts`.
5. Em `src/hooks`, ligue o motor ao React. Em `src/components/<tema>`, monte o laboratório com `LabLayout` e
   `LessonStage`, com `SpeedSelect` no fim dos controles. O motor anda por `useAnimationLoop`, que já segue a velocidade
   escolhida. Uma animação que só existe na cena usa o `speed` de `StageProps`.
6. Escreva os textos em `src/messages/<idioma>/<lição>.json`. Em `src/content/<tema>`, monte as quatro abas em `tabs.tsx` e
   inclua os exemplos nos dois idiomas.
7. Em `src/app/[locale]/licoes/<rota>`, crie `page.tsx`, com o `theme` da lição em `LessonPage`. O título e a descrição vão em `src/messages/<idioma>/pages.json`.
8. Em `e2e/lessons`, escreva o teste que cumpre as três missões.

O botão da jornada, a contagem de lições e o link da próxima lição saem de `lessons.ts`.

## Criar uma jornada

1. Escreva as paradas em `src/content/<tema>/stops.ts`, com ids que não existam em outra jornada (`ping-rede`), e junte
   esses ids a `StopId`, em `lessons.ts`.
2. Registre a jornada em `src/content/journeys.ts`. O seletor, o menu e os links entre camadas saem dali.
3. Desenhe o mapa em `src/scenes/journey/maps/<jornada>.ts`, com uma tomada por parada, e junte-o aos outros em `world.ts`.
   As cores dele entram em `colors.css`. A página da jornada fica em `src/app/[locale]/(mapa)`, o grupo das páginas que dividem a cena
   do mapa. Os parênteses não entram no endereço.
4. Crie as rotas em `src/app/[locale]/<jornada>`. Cada parada tem o próprio simulador; a que não tiver assunto para
   um experimento fica sem `explore`, como Pilha, no ping.

## Publicar na Vercel

Não é preciso arquivo de configuração nem variável de ambiente.

1. Em [vercel.com/new](https://vercel.com/new), importe o repositório do GitHub.
2. Confira se o framework detectado é Next.js e deixe o resto como está: raiz do repositório, `npm run build`.
3. Publique. Daí em diante, cada envio à `main` atualiza o site, e cada outra branch ganha um endereço de prévia.

A versão do Node vem de `engines`, no `package.json`, e é a mesma do `Dockerfile`: mude as duas juntas.

Para conferir o site no ar, rode os testes de navegador contra ele:

```bash
docker compose build e2e
docker compose run --rm --no-deps -e BASE_URL=https://o-endereco.vercel.app e2e
```

## Cabeçalhos de segurança

Ficam em `next.config.ts` e valem para todas as páginas. A política de conteúdo (CSP) só aceita arquivos do próprio site: um
script, uma fonte ou uma imagem de outro endereço é bloqueado até ser liberado ali.

## Endereço público

As etiquetas de compartilhamento precisam do endereço do site, lido no build:

- **Na Vercel:** é automático, pelo domínio de produção do projeto (`VERCEL_PROJECT_PRODUCTION_URL`).
- **Com domínio próprio ou em outra hospedagem:** defina `SITE_URL`, que tem prioridade. Exemplo:
  `SITE_URL=https://redes.example`.

As imagens de compartilhamento são `public/images/share.png` e `share-en.png`, uma captura da cena inicial com o título em
cada idioma. Refaça as duas se a cena mudar.
