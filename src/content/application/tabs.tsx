import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import commandsExample from "./examples/comandos.sh"
import pythonExample from "./examples/pedido_condicional.py"
import { RECORD_TYPES, SPECS, STATUS_CLASSES } from "./facts"

export const APPLICATION_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          A camada de aplicação é onde os programas conversam. Abrir uma página usa dois protocolos dela: o DNS descobre o
          endereço do servidor e o HTTP pede o conteúdo.
        </p>
        <h3>Uma pergunta, vários servidores</h3>
        <p>Nenhum servidor conhece todos os nomes. Cada um sabe indicar quem está mais perto da resposta:</p>
        <ul>
          <li>
            <strong>Raiz:</strong> sabe quem cuida de <code>.com</code>, <code>.org</code> e dos outros domínios de topo.
          </li>
          <li>
            <strong>Domínio de topo:</strong> sabe quem cuida de <code>example.com</code>.
          </li>
          <li>
            <strong>Autoritativo:</strong> tem o endereço de <code>www.example.com</code>.
          </li>
        </ul>
        <p>Seu computador pergunta só ao resolvedor, que faz esse percurso por ele.</p>
        <h3>Guardar para não perguntar de novo</h3>
        <p>
          Toda resposta do DNS traz um prazo de validade, o TTL. Até ele vencer, o resolvedor responde de memória. Por isso
          a troca de um endereço demora a ser percebida por todos.
        </p>
        <p>
          O navegador também guarda cópias das páginas. Quando não sabe se uma cópia ainda vale, ele pergunta. Se nada
          mudou, o servidor responde 304, sem enviar o conteúdo.
        </p>
        <h3>O HTTP não tem memória</h3>
        <p>
          Para o servidor, cada pedido é independente. Os sites reconhecem você com cookies: um valor que o servidor manda
          uma vez e o navegador devolve em todo pedido.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          Os tempos são inventados, mas plausíveis. Aqui a conexão fecha a cada visita e não há criptografia; na prática o
          navegador reaproveita conexões e quase tudo passa por HTTPS. O navegador e o sistema também guardam respostas do
          DNS por conta própria.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>O pedido HTTP</h3>
        <ol>
          <li>A primeira linha traz o método, o caminho e a versão.</li>
          <li>Depois vêm os cabeçalhos, um por linha. Só o Host é obrigatório no HTTP/1.1.</li>
          <li>Uma linha vazia encerra os cabeçalhos. O corpo, quando existe, vem depois dela.</li>
        </ol>
        <p>
          O Host existe porque vários sites podem dividir o mesmo IP. No simulador, os três nomes levam à mesma máquina.
        </p>
        <h3>O código da resposta</h3>
        <FactTable rows={STATUS_CLASSES} />
        <h3>Os registros do DNS</h3>
        <FactTable rows={RECORD_TYPES} />
        <h3>Dois jeitos de perguntar</h3>
        <p>
          Seu computador faz uma consulta <strong>recursiva</strong>: quer a resposta pronta. O resolvedor faz consultas{" "}
          <strong>iterativas</strong>: aceita uma indicação e segue para o próximo servidor.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <p>
          O mesmo pedido condicional da simulação, num servidor de verdade. Aqui a comparação é feita pela data da página,
          e não por uma etiqueta (ETag):
        </p>
        <CodeBlock file="pedido_condicional.py" code={pythonExample} />
        <p>Na segunda vez, o servidor manda só os cabeçalhos.</p>
        <h3>Na sua máquina</h3>
        <CodeBlock file="comandos.sh" code={commandsExample} />
        <p>
          O <code>dig</code> costuma vir em sistemas Unix ou no pacote do BIND. Nas ferramentas do navegador, a aba Rede
          mostra o tempo de DNS, conexão e espera de cada pedido.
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
          <li>Kurose e Ross, 6ª ed.: seções 2.1, 2.2 e 2.5</li>
          <li>Forouzan, 4ª ed.: capítulos 25 e 27</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc1034">RFC 1034</a>, o DNS
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc9110">RFC 9110</a>, o HTTP
          </li>
        </ul>
      </>
    ),
  },
]
