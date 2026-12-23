# Desenvolvimento

Tudo roda em Docker com Compose v2. Com GNU Make, `make help` lista os atalhos.

## Comandos

| Tarefa | Make | Docker Compose |
|---|---|---|
| Desenvolver, `localhost:3000` | `make dev` | `docker compose up --build --watch dev` |
| Lint | `make lint` | `docker compose run --rm tools npm run lint` |
| Tipos | `make typecheck` | `docker compose run --rm tools npm run typecheck` |
| Testes dos motores | `make test` | `docker compose run --rm tools npm test` |
| Testes no navegador | `make e2e` | `docker compose --profile e2e up --build --exit-code-from e2e e2e` |
| Produção local, `localhost:8080` | `make web` | `docker compose --profile web up --build web` |
| Tudo antes de concluir | `make check` | Lint, tipos e os dois tipos de teste, acima |
| Derrubar | `make down` | `docker compose --profile tools --profile web --profile e2e down` |

Se as portas estiverem ocupadas, defina `DEV_PORT` ou `WEB_PORT`.

Depois de mudar dependências, reconstrua a imagem de ferramentas: `docker compose --profile tools build tools`.

## Testes

- **Motores** (`src/lib/**/*.test.ts`, Vitest): conferem o comportamento dos protocolos. As taxas de erro da
  Física, por exemplo, são comparadas com a teoria.
- **Navegador** (`e2e/`, Playwright): cumprem as três missões de cada lição e percorrem a jornada, contra a
  imagem de produção. Também cobrem a página 404, a falta de WebGL e a acessibilidade.

Os testes no navegador não usam esperas fixas: cada passo aguarda algo visível na tela. Se um falhar, o rastro
da execução fica em `test-results/` e abre com `npx playwright show-trace <arquivo>`.

Para testar um site já publicado:

```bash
docker compose run --rm --no-deps -e BASE_URL=https://endereco e2e
```

## Convenções

- Código e comentários em inglês. Tudo o que o leitor vê, em português.
- Sem ponto e vírgula. O ESLint exige, e `npx eslint . --fix` corrige.
- Regras de protocolo ficam em `src/lib`, com testes. A interface só mostra.
- Textos simples e próprios. Quando o simulador se afasta da realidade, a lição avisa em "O que o simulador
  simplifica".
- Nomes, endereços IP e domínios fictícios usam as faixas reservadas para exemplos.
- Antes de usar uma API do Next.js, leia o guia em `node_modules/next/dist/docs/`. A versão instalada tem
  diferenças em relação às anteriores (ver [AGENTS.md](../AGENTS.md)).

## Criar uma lição

1. Escreva o motor em `src/lib/<tema>`, sem React, com testes.
2. Em `src/content/lessons.ts`, acrescente a parada, com texto, cor, cabeçalhos, rota e três missões. Se o
   identificador for novo, inclua-o em `StopId` e no tipo de `href`.
3. Em `src/components/scene/shots.ts`, defina a tomada: câmera, trajeto do pacote e destaques.
4. Em `src/components/<tema>`, monte o laboratório com `LabLayout`, `LessonStage` e `FreeCameraStage`.
5. Em `src/app/licoes/<tema>`, crie `page.tsx`, com os metadados, e `content.tsx`, com as quatro abas.
6. Em `e2e/lessons`, escreva o teste que cumpre as três missões.

O botão da jornada, a contagem de lições e o link da próxima lição saem de `lessons.ts`.

## Endereço público

As etiquetas de compartilhamento precisam do endereço do site, lido no build:

- **Na Vercel:** é automático, pelo domínio de produção do projeto (`VERCEL_PROJECT_PRODUCTION_URL`).
- **Com domínio próprio ou em outra hospedagem:** defina `SITE_URL`, que tem prioridade. Exemplo:
  `SITE_URL=https://redes.example`.

A imagem de compartilhamento é `src/app/opengraph-image.png`, uma captura da cena inicial com o título. Refaça
se a cena mudar.
