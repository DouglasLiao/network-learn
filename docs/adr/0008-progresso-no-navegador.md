# 0008. Progresso guardado no navegador

- **Situação:** aceita
- **Data:** 23/12/2026

## Contexto

As missões cumpridas precisam sobreviver a uma nova visita. O site não tem outro dado para guardar.

## Decisão

Guardar a lista de missões no `localStorage`, sem cadastro nem servidor.

## Consequências

- O site continua estático, simples de hospedar e sem dados pessoais.
- O progresso não acompanha a pessoa em outro aparelho e se perde ao limpar o navegador.
- Os identificadores das missões viram contrato: mudar um deles apaga aquele progresso.
