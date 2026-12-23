# Redes Interativas — Contexto para continuar no VS Code

> Cole este arquivo inteiro como primeira mensagem para o Claude no VS Code,
> para que ele tenha todo o contexto do projeto sem precisar que você reexplique.

## 1. O que é o projeto

Uma página web (não um app educacional genérico — uma experiência visual) para **aprender
redes de computadores** (camada física até segurança), com o mesmo nível de produção e
"wow factor" do site de referência de Arduino abaixo. O conteúdo técnico vem de dois livros-texto
clássicos que o usuário (Douglas) já possui em PDF.

**Objetivo final:** uma página com uma cena 3D de assinatura (uma topologia de rede — host,
switch, roteador, servidor — com um pacote de dados viajando entre eles), onde o scroll do
usuário avança tanto a câmera/animação 3D quanto o conteúdo textual de cada "lição", camada
por camada do modelo OSI/TCP-IP.

## 2. Referência de estilo e interação

Site: `https://learn-arduino-red.vercel.app/`

- Curso de Arduino com 16 lições, estrutura "Explore · Entenda · Construa".
- Viewport 3D grande e persistente no centro, com controles (arrastar/WASD para mover, Q/E
  para rotacionar, scroll para zoom).
- Abas por lição: Overview, Pinout, Example, Specifications; contador de progresso tipo
  "Basics 0/16"; editor de código "Try it yourself"; monitor serial.
- Hospedado na Vercel, fortemente baseado em JS/WebGL (muito provavelmente Three.js /
  React Three Fiber, dado os controles de câmera customizados).
- Progressão pedagógica: fundamentos → entradas → saídas/som → sensoriamento → motores →
  projeto-capstone que combina tudo.

**O que queremos replicar:** a sensação de "uma cena 3D viva que é o fio condutor de todo o
curso", com abas/paineis 2D sobrepostos para o conteúdo detalhado de cada lição — não
necessariamente clonar o Arduino lição por lição.

## 3. Material-fonte (os dois livros)

Os PDFs devem estar no projeto (sugestão: pasta `/docs/livros/` ou referenciados por caminho
absoluto — pedir ao usuário onde estão no disco se não estiverem no repo).

1. **Forouzan, Behrouz A. — "Comunicação de Dados e Redes de Computadores", 4ª ed. (McGraw-Hill,
   2010).** Abordagem **bottom-up**, muito detalhada por camada. Sumário confirmado:
   - Parte 1 — Visão Geral: Cap. 1 Introdução; Cap. 2 Modelos de Redes
   - Parte 2 — Camada Física e Meios de Transmissão: Cap. 3 Dados e Sinais; Cap. 4 Transmissão
     Digital; Cap. 5 Transmissão Analógica; Cap. 6 Largura de Banda (Multiplexação/Espalhamento);
     Cap. 7 Meios de Transmissão; Cap. 8 Comutação; Cap. 9 Redes Telefônicas e a Cabo
   - Parte 3 — Camada de Enlace de Dados: Cap. 10 Detecção/Correção de Erros; Cap. 11 Controle
     do Enlace; Cap. 12 Acesso Múltiplo; Cap. 13 LANs com Fio (Ethernet); Cap. 14 LANs sem Fio;
     Cap. 15 Conexão de LANs/Backbone/VLANs; Cap. 16 WANs sem Fio (Celular/Satélite);
     Cap. 17 SONET/SDH; Cap. 18 Frame Relay e ATM
   - Parte 4 — Camada de Rede: Cap. 19 Endereçamento Lógico; Cap. 20 IP; Cap. 21 Mapeamento de
     Endereços/ICMP/Multicast; Cap. 22 Entrega, Encaminhamento e Roteamento
   - Parte 5 — Camada de Transporte: Cap. 23 UDP/TCP/SCTP; Cap. 24 Controle de Congestionamento e QoS
   - Parte 6 — Camada de Aplicação: Cap. 25 DNS; Cap. 26 Login Remoto/E-mail/FTP; Cap. 27 WWW e
     HTTP; Cap. 28 SNMP; Cap. 29 Multimídia
   - Parte 7 — Segurança: Cap. 30 Criptografia; Cap. 31 Segurança de Redes; Cap. 32 IPSec/SSL-TLS/PGP/VPN/Firewalls

2. **Kurose, James F. & Ross, Keith W. — "Redes de Computadores e a Internet: uma abordagem
   top-down", 6ª ed. (Pearson, 2013).** Abordagem **top-down** (da aplicação até a física) —
   usar como narrativa motivacional/sequência de "por que isso importa", com foco forte em
   Internet real e exercícios de sockets.
   ⚠️ **Ainda não confirmamos o sumário exato deste PDF** (só lemos capa/prefácio). Ao começar
   a trabalhar o conteúdo, ler o sumário real do arquivo antes de montar o mapeamento de lições.

## 4. Abordagem escolhida: **C — Híbrida**

Entre as opções avaliadas (3D total estilo Arduino / scrollytelling 2D puro / híbrido / simulador
tipo Packet Tracer), o usuário escolheu a **híbrida**:

- Um "palco" 3D leve e persistente (topologia simplificada: host → switch → roteador → ISP →
  servidor) como elemento de assinatura, controlado pelo scroll.
- Conteúdo detalhado de cada camada em painéis 2D sobrepostos (GSAP/Framer Motion + diagramas D3),
  em vez de modelar cada protocolo inteiramente em 3D.

### Mapeamento de conteúdo por "lição" (ordem top-down, estilo Kurose; profundidade técnica do
Forouzan):

1. **Aplicação** (origem) — HTTP/DNS/e-mail → Kurose cap. de aplicação; Forouzan caps. 25-29
2. **Transporte** — UDP/TCP, controle de congestionamento → Forouzan caps. 23-24 (ótimo para
   animar janela deslizante/slow start)
3. **Rede** — endereçamento IP, roteamento → Forouzan caps. 19-22 (pacote saltando entre roteadores)
4. **Enlace** — Ethernet, switches, Wi-Fi, detecção/correção de erro → Forouzan caps. 10-16
   (quadros, CRC, CSMA/CD — muito visual)
5. **Física** — sinais, modulação, meios de transmissão → Forouzan caps. 3-9 (ondas/sinais)
6. **Segurança** — criptografia, VPN, firewall → Forouzan caps. 30-32 (capstone, tipo
   ataque/defesa)
7. **Aplicação (destino)** — fecha o ciclo da requisição no servidor

## 5. O que já existe (esqueleto entregue)

Projeto Next.js em `network-learn/` (já movido para o VS Code), com build testado e passando:

- **Stack:** Next.js 16 (App Router, TS, Tailwind) + React Three Fiber + @react-three/drei +
  Three.js + GSAP (ScrollTrigger).
- `src/components/scene/topology.ts` — define os nós da topologia (hoje: Host, Switch,
  Servidor — placeholder de 3 nós) e a curva 3D (`CatmullRomCurve3`) que liga eles.
- `src/components/scene/Node.tsx` — representa um dispositivo (hoje: cubo + label via
  `drei/Text`), com prop `active` para destaque.
- `src/components/scene/Packet.tsx` — o pacote de dados (octaedro laranja), posição controlada
  externamente (não por estado React) para sincronizar com o scroll.
- `src/components/scene/ScrollScene.tsx` — `Canvas` fixo em background; `ScrollTrigger` lê o
  progresso do scroll (`#scroll-content`) e move o pacote ao longo da curva + atualiza o nó ativo.
- `src/app/page.tsx` — 3 seções de texto (placeholder) sobre a cena 3D fixa.
- Fontes: removi `next/font/google` (Geist) porque o build falhou por falta de acesso à rede no
  sandbox de teste — pode reintroduzir fontes do Google ou usar `next/font/local` /
  `fontsource` se preferir algo mais robusto a builds offline/CI restrito.

**Pendências conhecidas do esqueleto:** só 3 nós (precisa virar 7 lições), cubos genéricos no
lugar de modelos `.glb` reais, path reto (sem desvio vertical nem múltiplos "saltos" visuais),
sem os painéis 2D de conteúdo por camada, sem abas estilo Overview/Protocolo/Exemplo.

## 6. O que precisamos alcançar (próximos passos, em ordem sugerida)

1. Confirmar o sumário real do Kurose e fechar o mapeamento definitivo de 7 lições (seção 4).
2. Expandir `topology.ts` para os nós completos (host, switch, roteador, ISP/nuvem, servidor —
   ou o conjunto que o mapeamento final definir).
3. Trocar os cubos por modelos `.glb` reais (ver seção 8 — assets).
4. Construir os painéis de conteúdo 2D por lição (abas Overview/Protocolo/Exemplo/Especificações,
   como no site de referência), com os diagramas D3 específicos de cada camada (janela TCP,
   Dijkstra, CRC, etc.).
5. Adicionar progresso/navegação (contador tipo "Camadas 0/7") e âncoras de navegação direta
   (não só scroll linear).
6. Polimento visual: paleta de cores, tipografia, iluminação da cena, pós-processamento leve
   (glow no pacote, por exemplo).
7. Deploy na Vercel.

## 7. MCPs para conectar e validar

- **Spline** (`mcp__Spline__*`) — já está conectado nesta conta (uso pessoal,
  **plano Free, limite de 20 chamadas de ferramenta/dia**). Validar com
  `mcp__Spline__spline_profile` (sem argumentos) — deve retornar email/plano/contador do dia.
  **Importante:** por causa do limite diário baixo, usar o Spline MCP só para gerar/ajustar
  peças 3D pontuais (ex.: um modelo de roteador) ou prototipar a cena de assinatura — não para
  iterar o projeto inteiro por lá. Fluxo: `spline_create_file` (ou `spline_open_file`) → `load_skill`
  com "authoring-guide", "authoring-guide-2", "authoring-guide-3" (uma vez cada, antes do
  primeiro `run_code`) → construir/editar com `run_code` → exportar como glTF/GLB ou código
  React/r3f para trazer para este projeto.
- **GitHub** (se disponível no VS Code) — para versionar o repo e abrir PRs conforme o projeto
  avança.
- **Vercel** (se houver MCP/CLI configurado) — para deploy e checagem de build/preview.
- Qualquer MCP de geração de imagem/3D adicional que o usuário tenha conectado (Meshy, Tripo3D
  não têm MCP oficial amplamente padronizado até o momento — nesses casos, gerar no site e
  importar o arquivo `.glb` manualmente no projeto).

Ao abrir o projeto no VS Code, rodar primeiro:

```bash
cd network-learn
npm install
npm run dev
```

E confirmar que a build de produção ainda passa (`npm run build`) antes de começar a mexer.

## 8. Tecnologias e onde buscar assets (referência completa)

### Stack de código
- Next.js (`nextjs.org`) — framework
- Vercel (`vercel.com`) — deploy
- Tailwind CSS (`tailwindcss.com`) — estilização
- TypeScript — tipagem

### Cena 3D
- React Three Fiber (`r3f.docs.pmnd.rs`) + `@react-three/drei` (`github.com/pmndrs/drei`)
- `@react-three/postprocessing` (`github.com/pmndrs/postprocessing`) — glow/bloom no pacote
- Spline (`spline.design`) — editor 3D no-code/low-code, exporta para React/r3f/Three.js/GLB

### Animação / scroll
- GSAP + ScrollTrigger (`gsap.com`)
- Framer Motion (`motion.dev`) — transições de UI (abas, cards)
- Lenis (`lenis.darkroom.engineering`) — smooth scroll

### Diagramas de dados
- D3.js (`d3js.org`) — janela TCP, roteamento, congestionamento
- Visx (`airbnb.io/visx`) — D3 + React
- Zdog (`zzz.dog`) — alternativa pseudo-3D leve (SVG/Canvas)

### Animação vetorial interativa
- Rive (`rive.app`) — state machines para ícones/status interativos
- Lottie (`lottiefiles.com`) — animações vetoriais prontas

### Partículas
- tsParticles (`particles.js.org`) / `react-tsparticles`

### Geração de modelos 3D (IA)
- Meshy (`meshy.ai`) — texto/imagem → modelo 3D texturizado
- Tripo3D / Tripo Studio (`studio.tripo3d.ai`)
- Spline AI 3D (dentro do próprio editor)

### Bancos de assets prontos (grátis)
- Quaternius (`quaternius.com`) e Poly Pizza (`poly.pizza`) — buscar "server", "router", "tech"
- Kenney.nl — packs genéricos reaproveitáveis (antenas, painéis, cubos)
- Sketchfab (`sketchfab.com`) — filtrar "Downloadable" + licença CC — "network switch",
  "server rack", "router"

### Termos de busca sugeridos para os modelos
`router`, `network switch`, `server rack` / `server tower`, `ethernet cable` / `fiber optic
cable`, `wifi antenna` / `wireless access point`, `firewall` / `shield icon 3d`, `satellite
dish`, `laptop` / `desktop computer` / `smartphone`, `cloud` (para representar "a Internet"),
`data packet` / `cube with glow`

### Ícones/UI 2D
- Lucide Icons (`lucide.dev`) ou Heroicons (`heroicons.com`)
- unDraw (`undraw.co`) — ilustrações planas para telas de overview

### Fontes
- Fontsource (`fontsource.org`) — hospedar fonte localmente, evita dependência de rede do
  Google Fonts no build (problema que já tivemos no esqueleto)

## 9. Observações finais para quem continuar

- O usuário (Douglas) é desenvolvedor pleno, stack principal Django + React, estudando Golang;
  tem outros projetos em paralelo — manter as respostas objetivas e técnicas, sem enrolação.
- O design final deve manter a identidade "educacional e polida" do site de referência, mas
  tematizada em redes de computadores (paleta escura, tons de azul/verde/laranja já usados no
  esqueleto são um bom ponto de partida).
- Sempre validar build (`npm run build`) depois de mudanças estruturais antes de considerar uma
  etapa concluída.

## 10. Estado atual (23/12/2026) — prevalece sobre as seções 2, 5, 6 e 8

**Referência, vista no navegador:** é um app isométrico de tela fixa, sem scroll, em estilo
ilustrado (cores chapadas e contorno).

**Decisões:**
- Estilo ilustrado isométrico em paleta escura, com contorno creme.
- Scroll como jornada resumida; um botão "Explorar" abrirá o modo profundo de cada lição (Fase 2).
- Dispositivos modelados em código. Modelos `.glb` só se faltar alguma forma orgânica.
- Tudo roda em Docker (ver README). Os PDFs ficam fora do Git e das imagens.

**Arquitetura da cena:** camadas não são lugares, então cada parada define uma *tomada* própria
(câmera, trajeto do pacote, rótulos e efeito).
- `src/content/lessons.ts` — textos, ordem e cabeçalhos presentes em cada lição.
- `src/components/scene/shots.ts` — tomadas e interpolação de câmera e pacote.
- `src/components/scene/topology.ts` — dispositivos, enlaces e placas.
- `src/components/scene/Director.tsx` — única peça que move a câmera; reserva a área do texto.
- `src/components/scene/effects/` — fluxo TCP, sinal no cabo e tráfego bloqueado.
- `src/components/journey/` — ligação com o scroll e navegação entre lições.

**Lições completas:** Aplicação (`/licoes/aplicacao`), Transporte (`/licoes/transporte`),
Rede (`/licoes/rede`), Enlace (`/licoes/enlace`), Física (`/licoes/fisica`),
Segurança (`/licoes/seguranca`) e Destino (`/licoes/destino`). São todas as sete.

Peças comuns, em `src/components/lesson/`:
- `LessonPage` — barra de título, volta à jornada e próxima lição.
- `LabLayout` e `Panel` — grade do laboratório: simulação à esquerda, abas e detalhes à direita.
- `LessonStage` — moldura do palco, missões e legenda. `FreeCameraStage` — canvas com câmera livre.
- `useHydrated` — o `LabLayout` deixa os controles inertes até o React responder.
- `Tabs`, `HeaderDiagram`, `Figure`, `useAnimationLoop`.
- Em `src/components/scene/`: `Cubes` (pacotes em movimento), `Cable` e `onScreen` (posições pensadas para a tela).

Transporte:
- `src/lib/tcp/simulation.ts` — motor TCP Reno puro, sem React, com testes ao lado.
- `src/components/transport/` — palco 3D, janela deslizante, gráfico e controles.
- `src/app/licoes/transporte/content.tsx` — textos das abas.

Rede:
- `src/lib/routing/` — Dijkstra passo a passo, tabelas de repasse e tráfego salto a salto, com testes.
- `src/components/routing/network.ts` — roteadores, custos e posições, pensadas para a tela.

Enlace:
- `src/lib/link/crc.ts` — divisão módulo 2 passo a passo. `switched-lan.ts` — switch que aprende endereços.
- `src/components/link/` — palco, painel de bits (`CrcPanel`) e tabela do switch.

Aplicação:
- `src/lib/web/visit.ts` — calcula todas as mensagens de uma visita (DNS, TCP, HTTP) e o que fica na memória.
  `playback.ts` — posição na lista, para assistir ou andar passo a passo.
- `src/components/application/` — palco, mensagem atual, tempos e memória. Os nomes e IPs são os reservados para exemplos.

Física:
- `src/lib/signal/` — códigos de linha, canal com perda e ruído (semente fixa) e envios repetidos. As taxas de erro
  são testadas contra a teoria.
- `src/components/signal/` — onda sobre o cabo, osciloscópio e limite de Shannon.

Segurança:
- `src/lib/firewall/policy.ts` — regras, primeira que serve decide, conexões lembradas e regras nunca usadas.
  `perimeter.ts` — tráfego misto e placar de acertos.
- `src/components/security/` — palco, editor de regras e visão do espião (texto puro ou um registro TLS real).

Destino:
- `src/lib/arrival/frame.ts` — monta os bytes reais de um quadro, com ou sem defeito, e confere cada cabeçalho.
  `desk.ts` — pacotes sobre a mesa, acertos e erros.
- `src/components/arrival/` — blocos do pacote, tabela de inspeção e bytes em hexadecimal.

Regras gerais:
- Código sem `;`, exigido pelo ESLint (`@stylistic`). `npx eslint . --fix` corrige.
- Cada lição tem um motor puro em `src/lib/`, testado, e a interface só o exibe.
- `src/lib/progress.ts` guarda as missões cumpridas no navegador.
- Para uma lição nova: preencher `explore` (rota e missões) em `lessons.ts`; o botão, o visto e a
  contagem na jornada saem daí. Uma lição conta como concluída quando todas as missões são feitas.

- Acessibilidade: axe sem violações (WCAG 2.2 AA) em todas as páginas; áreas de toque com pelo menos 24 px.
- Falta para a publicação: `metadataBase` e imagem de compartilhamento, que dependem do domínio.

- Testes no navegador em `e2e/` (Playwright, `make e2e`): missões das sete lições, jornada, 404, falta de WebGL e
  acessibilidade, contra a imagem de produção ou contra `BASE_URL`.

**Fases:** 0 infra (feita) · 1 motor da cena (feita) · 2 lição piloto Transporte (feita) · 3 demais lições (feita) · 4 polimento (feita) · 5 deploy na Vercel (testes e2e feitos).
