# 0013. Cores só no CSS, cada uma com seu motivo

- **Situação:** aceita
- **Data:** 23/12/2026

## Contexto

Havia valores de cor em quinze arquivos, muitos repetidos. Não dava para saber se duas cores iguais tinham o mesmo
papel, nem por que uma existia. As cenas 3D não leem variáveis CSS sozinhas.

## Decisão

Toda cor é declarada em `src/styles/colors.css`, embaixo de um comentário que diz onde é usada e por que existe. O
código guarda apenas o nome. O DOM usa a variável, e as cenas leem o valor dela ao carregar. A paleta padrão do
Tailwind foi desligada, para que só existam as cores do projeto.

O ESLint recusa cores fora desse arquivo. Um teste confere se todas têm motivo, se nenhuma se repete e se os nomes
batem com `src/constants/colors.ts`.

## Consequências

- Mudar uma cor é editar uma linha, e a cena acompanha ao recarregar a página.
- Há duas exceções, porque o navegador as lê fora do CSS: a cor da barra do navegador e o ícone. O teste confere se
  seguem a paleta.
- A imagem de compartilhamento é uma captura e precisa ser refeita à mão.
