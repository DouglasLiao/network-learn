# 0015. Recarga automática sem `--watch`

- **Situação:** aceita
- **Data:** 23/12/2026
- **Substitui:** a sincronização de arquivos da [0007](0007-docker-com-watch.md)

## Contexto

As edições só chegavam ao container com `docker compose up --watch`. Sem a opção, ou ao iniciar pelo Docker Desktop,
o site abria normalmente, mas ficava parado na versão da imagem, sem nenhum aviso.

Montar as pastas resolve a cópia, mas não o aviso: num teste no Windows, uma edição não gerou nenhum evento dentro
do container.

## Decisão

Montar `src`, `public` e `next.config.ts` no container, só para leitura, e verificar os arquivos a cada 500 ms. O
Next.js tem dois observadores: o Watchpack, para rotas e configuração, e o Turbopack, para o código. O primeiro lê
`WATCHPACK_POLLING`, e o `next.config.ts` repassa o mesmo valor ao segundo.

## Consequências

- A recarga funciona com qualquer forma de iniciar o serviço `dev`.
- Medido aqui: de 0,5 a 1,2 segundo por edição, cerca de 2 segundos para uma rota nova, e de 3% a 10% de um
  núcleo com o servidor parado.
- O guia do Next.js desaconselha essa verificação em projetos grandes, pelo custo. Se o projeto crescer e pesar,
  aumente o intervalo ou guarde o código dentro do WSL.
- Raramente, o Watchpack deixa de notar uma pasta de rota criada com o servidor no ar, e a página dá 404. A causa não foi
  encontrada. Reiniciar o serviço resolve.
- Dependências novas ainda pedem reconstruir a imagem. O `make dev` faz isso sozinho, com `--watch`.
