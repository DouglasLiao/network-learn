# 0007. Ambiente em Docker, com sincronização de arquivos

- **Situação:** aceita; a sincronização por `watch` foi substituída pela [0015](0015-recarga-sem-watch.md)
- **Data:** 23/12/2026

## Contexto

O desenvolvimento acontece no Windows, e o ambiente precisa ser o mesmo em qualquer máquina. Pastas do Windows
montadas no container perdem os avisos de mudança, o que obrigaria a verificar os arquivos o tempo todo.

## Decisão

Rodar tudo pelo Docker Compose. No desenvolvimento, o `docker compose watch` copia as edições para o container. As
ferramentas, a imagem de produção e os testes no navegador são serviços separados.

## Consequências

- A única exigência é o Docker, e as edições aparecem em cerca de um segundo.
- É preciso usar `--watch`; sem ele, as edições não chegam ao container.
- Dependências novas pedem reconstruir a imagem.
- A Vercel não usa essas imagens: ela faz o próprio build.
