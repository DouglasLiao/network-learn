# Redes Interativas

Curso visual de redes de computadores: uma cena 3D acompanha uma requisição pela rede, camada por
camada. Next.js, React Three Fiber e GSAP.

## Desenvolvimento

Requer Docker com Compose v2. Com GNU Make, `make help` lista os atalhos.

| Tarefa | Make | Docker Compose |
|---|---|---|
| Dev com Fast Refresh, `localhost:3000` | `make dev` | `docker compose up --build --watch dev` |
| Lint | `make lint` | `docker compose run --rm tools npm run lint` |
| Checagem de tipos | `make typecheck` | `docker compose run --rm tools npm run typecheck` |
| Testes | `make test` | `docker compose run --rm tools npm test` |
| Testes no navegador | `make e2e` | `docker compose --profile e2e up --build --exit-code-from e2e e2e` |
| Produção local, `localhost:8080` | `make web` | `docker compose --profile web up --build web` |
| Derrubar tudo | `make down` | `docker compose --profile tools --profile web --profile e2e down` |

O código chega ao container de dev pelo `--watch`; sem essa opção, as edições não aparecem.

Depois de mudar dependências, reconstrua a imagem de ferramentas:
`docker compose --profile tools build tools`.

Os testes no navegador ficam em `e2e/` e usam a imagem de produção. Se algum falhar, o rastro da
execução fica em `test-results/` e abre com `npx playwright show-trace <arquivo>`. Para testar um site
publicado: `docker compose run --rm --no-deps -e BASE_URL=https://endereco e2e`.

## Fontes

O conteúdo se apoia em Forouzan (4ª ed.) e Kurose & Ross (6ª ed.). Os PDFs ficam em `docs/livros/`,
fora do Git e das imagens Docker.
