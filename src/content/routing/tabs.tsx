import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import HeaderDiagram from "@/components/lesson/HeaderDiagram"
import type { Tab } from "@/components/lesson/Tabs"

import prefixExample from "./examples/prefixo_mais_longo.py"
import tracerouteExample from "./examples/traceroute.py"
import { ALGORITHMS_COMPARED, FRAGMENTS, INITIAL_TTLS, IPV4_FIELDS, PRIVATE_RANGES, SPECS } from "./facts"

export const ROUTING_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          A camada de rede leva um datagrama de um computador a outro, passando por roteadores que não se conhecem todos.
          São dois trabalhos diferentes.
        </p>
        <ul>
          <li>
            <strong>Repasse:</strong> olhar o destino, consultar a tabela e mandar para o vizinho certo. Acontece a cada
            pacote, em cada roteador.
          </li>
          <li>
            <strong>Roteamento:</strong> preencher essas tabelas. Acontece quando a rede muda.
          </li>
        </ul>
        <p>Ninguém guarda o caminho inteiro: a tabela diz só qual é o próximo salto.</p>
        <h3>Dois jeitos de achar a rota</h3>
        <ul>
          <li>
            <strong>Estado de enlace:</strong> cada roteador conta a todos quanto custam seus enlaces. Com o mapa completo,
            cada um calcula sozinho os menores caminhos com o algoritmo de Dijkstra.
          </li>
          <li>
            <strong>Vetor de distâncias:</strong> cada roteador conta só aos vizinhos a que distância acha que está de cada
            destino. Todos repetem isso até ninguém ter novidade.
          </li>
        </ul>
        <p>
          O primeiro exige mais memória e mensagens para toda a rede, mas reage rápido. O segundo é mais simples, e paga por
          isso quando um enlace cai.
        </p>
        <FactTable rows={ALGORITHMS_COMPARED} />
        <h3>Por que surge um laço</h3>
        <p>
          Quando G some, D perde a rota, mas ainda ouve de C: &ldquo;eu chego lá&rdquo;. Só que C passava por D. Um aponta para o outro, e a
          distância sobe a cada rodada até passar do limite. É a <strong>contagem até o infinito</strong>. Enquanto isso, os
          pacotes giram, e só o TTL os tira da rede.
        </p>
        <h3>O custo é uma escolha</h3>
        <p>
          Quem administra a rede define os custos. No OSPF, é comum dar custo menor aos enlaces mais rápidos. O caminho mais
          barato pode ter mais saltos.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          Em estado de enlace, as tabelas mudam na hora. Numa rede real, o aviso leva um tempo para se espalhar, e laços
          curtos também acontecem. No vetor de distâncias, as trocas são todas ao mesmo tempo, em rodadas, e o limite é 64. No
          RIP, é 16.
        </p>
        <p>
          O TTL começa em 8 para o laço caber na tela, e o aviso ICMP volta pelo caminho que o pacote fez.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>Dijkstra em três passos</h3>
        <ol>
          <li>Comece na origem, com custo 0. Todo o resto está a uma distância infinita.</li>
          <li>Fixe o roteador mais próximo que ainda não foi fixado. A distância dele não muda mais.</li>
          <li>Veja se passar por ele barateia o caminho até os vizinhos. Repita até fixar todos.</li>
        </ol>
        <h3>Vetor de distâncias em três passos</h3>
        <ol>
          <li>Anote quanto custa chegar a cada vizinho.</li>
          <li>Receba o vetor de cada um e some o custo do enlace até ele.</li>
          <li>Fique com a menor soma. Se algo mudou, avise os vizinhos.</li>
        </ol>
        <h3>O cabeçalho IPv4</h3>
        <p>Cada linha tem 32 bits. Escolha um campo para ver o que ele faz.</p>
        <HeaderDiagram label="Campos do cabeçalho IPv4" fields={IPV4_FIELDS} initial={7} />
        <h3>Do próximo salto ao quadro</h3>
        <p>
          A tabela dá o endereço IP do próximo roteador, mas o enlace só entende endereços MAC. O ARP faz essa ponte:
          pergunta a todos na rede local quem tem aquele IP e guarda a resposta. O IP de destino não muda no caminho. O MAC
          muda a cada salto.
        </p>
        <h3>Fragmentação</h3>
        <p>
          Cada enlace tem um tamanho máximo, a MTU. Um datagrama de 4.000 bytes não passa numa MTU de 1.500, e o roteador o
          divide em três. Cada parte leva seu próprio cabeçalho de 20 bytes:
        </p>
        <FactTable rows={FRAGMENTS} />
        <p>
          O deslocamento conta blocos de 8 bytes: 1.480 ÷ 8 = 185. Só o destino remonta. Se uma parte se perde, o datagrama
          inteiro se perde, e por isso os sistemas atuais descobrem a menor MTU do caminho antes. No IPv6, roteadores não
          fragmentam.
        </p>
        <h3>ICMP, o mensageiro dos erros</h3>
        <p>
          Quando descarta um pacote por TTL zerado ou por falta de rota, o roteador costuma avisar a origem com uma mensagem
          ICMP: tipo 11, tempo excedido, ou tipo 3, destino inalcançável.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>Como o traceroute funciona</h3>
        <p>
          Ele envia pacotes com TTL 1, 2, 3 e assim por diante. Cada um morre um roteador adiante, e o aviso ICMP conta onde
          foi:
        </p>
        <CodeBlock file="traceroute.py" code={tracerouteExample} />
        <p>
          O botão Traceroute faz o mesmo no simulador. No seu computador, use <code>traceroute</code> no Linux e no macOS, ou{" "}
          <code>tracert</code> no Windows. Um asterisco quer dizer que aquele roteador não respondeu.
        </p>
        <h3>Qual linha da tabela vale</h3>
        <p>
          Tabelas reais guardam blocos de endereços, não computadores. Quando mais de um bloco serve, vence o{" "}
          <strong>prefixo mais longo</strong>, o mais específico:
        </p>
        <CodeBlock file="prefixo_mais_longo.py" code={prefixExample} />
        <p>
          A rede <code>0.0.0.0/0</code> contém todos os endereços. É a rota padrão, usada quando nada mais específico serve.
        </p>
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <FactTable rows={SPECS} />
        <h3>Faixas privadas</h3>
        <p>Podem se repetir em qualquer rede interna. Para sair à internet, passam por um NAT.</p>
        <FactTable rows={PRIVATE_RANGES} />
        <h3>TTL inicial mais comum</h3>
        <FactTable rows={INITIAL_TTLS} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 4.3 a 4.6</li>
          <li>Forouzan, 4ª ed.: capítulos 19 a 22</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc791">RFC 791</a>, o IPv4
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc8200">RFC 8200</a>, o IPv6
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc792">RFC 792</a>, o ICMP
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc1918">RFC 1918</a>, as faixas privadas
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc2328">RFC 2328</a>, o OSPF
          </li>
        </ul>
      </>
    ),
  },
]
