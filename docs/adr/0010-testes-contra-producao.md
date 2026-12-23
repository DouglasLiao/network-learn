# 0010. Testes no navegador contra a imagem de produção

- **Situação:** aceita
- **Data:** 23/12/2026

## Contexto

Os testes dos motores não garantem que uma missão possa ser cumprida na tela. As simulações correm em tempo real, e
esperas fixas deixariam os testes lentos e instáveis.

## Decisão

Usar Playwright em Docker contra a imagem de produção. Cada teste cumpre as missões como uma pessoa faria e aguarda
algo visível, nunca um tempo fixo. O Chromium vem na versão pedida pelo Playwright instalado. O endereço pode ser
trocado por `BASE_URL`, para testar o site publicado.

## Consequências

- O que passa nos testes é o mesmo que seria publicado.
- A cena é desenhada pelo processador, então os testes rodam em quatro processos no máximo.
- O serviço atende também como `site.test`, porque o Chromium força HTTPS em um endereço chamado só `web`.
- Só o Chromium é coberto; Firefox e Safari não são testados.
