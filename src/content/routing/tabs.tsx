import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import HeaderDiagram from "@/components/lesson/HeaderDiagram"
import type { Tab } from "@/components/lesson/Tabs"

import pythonExample from "./examples/prefixo_mais_longo.py"
import { IPV4_FIELDS, SPECS } from "./facts"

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
        <h3>De onde vem a rota</h3>
        <p>
          No roteamento por estado de enlace, cada roteador conta a todos os outros quanto custam seus enlaces. Com o mapa
          completo, cada um calcula sozinho os menores caminhos usando o algoritmo de Dijkstra.
        </p>
        <h3>O custo é uma escolha</h3>
        <p>
          Quem administra a rede define os custos. No OSPF, é comum dar custo menor aos enlaces mais rápidos. O caminho mais
          barato pode ter mais saltos.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          Aqui as tabelas mudam na hora. Numa rede real, a notícia da falha leva um tempo para se espalhar, e nesse
          intervalo pacotes podem se perder ou andar em círculos.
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
        <h3>O cabeçalho IPv4</h3>
        <p>Cada linha tem 32 bits. Escolha um campo para ver o que ele faz.</p>
        <HeaderDiagram label="Campos do cabeçalho IPv4" fields={IPV4_FIELDS} initial={7} />
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <p>
          Tabelas reais guardam blocos de endereços, não computadores. Quando mais de um bloco serve, vence o{" "}
          <strong>prefixo mais longo</strong>, o mais específico:
        </p>
        <CodeBlock code={pythonExample} />
        <p>
          A rede <code>0.0.0.0/0</code> contém todos os endereços. É a rota padrão, usada quando nada mais específico serve.
        </p>
        <p>
          Para ver os roteadores até um site, use <code>traceroute</code> no Linux e no macOS, ou <code>tracert</code> no
          Windows. Eles enviam pacotes com TTL 1, 2, 3 e assim por diante, e anotam quem avisa o descarte.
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
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 4.4 a 4.6</li>
          <li>Forouzan, 4ª ed.: capítulos 19 a 22</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc791">RFC 791</a>, o IPv4
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc2328">RFC 2328</a>, o OSPF
          </li>
        </ul>
      </>
    ),
  },
]
