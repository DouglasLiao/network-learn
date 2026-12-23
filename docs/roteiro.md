# Roteiro

As sete lições da jornada padrão já têm a profundidade planejada: três missões cada, com simulador, abas e métricas
próprias. O que cada uma faz está em [Lições](licoes.md), e o que ficou de fora dos livros, em
[Literatura](literatura.md). O próximo passo são as outras jornadas. A do ping está pronta.

Quando uma missão nova entra, ela substitui a que ensina algo parecido, para continuarem sendo três por lição.

## Outras jornadas

O seletor da tela inicial leva à página de cada uma. Só as camadas em que o conceito muda ganham conteúdo próprio; as
outras usam o da jornada padrão. O motivo está na [decisão 0018](adr/0018-uma-pagina-por-jornada.md).

| Jornada | O que ensina de novo | Camadas com conteúdo próprio |
|---|---|---|
| Chamada de voz (SIP e RTP) | UDP, e por que não reenviar | Aplicação, Transporte |
| E-mail (SMTP) | Repasse entre servidores e fila de reenvio | Aplicação |
| Entrar no Wi-Fi (802.11 e DHCP) | O que acontece antes de ter um endereço | Enlace, Rede |
| Vídeo em partes (DASH) | Pedidos seguidos e troca de qualidade | Aplicação, Transporte |
| VPN (IPsec) | Um pacote dentro de outro | Rede, Segurança |
