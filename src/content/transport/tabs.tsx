import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import HeaderDiagram from "@/components/lesson/HeaderDiagram"
import type { Tab } from "@/components/lesson/Tabs"

import pythonExample from "./examples/pedido_http.py"
import { SPECS, TCP_FIELDS } from "./facts"

export const TRANSPORT_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          O IP não garante nada: pacotes podem sumir, repetir ou chegar fora de ordem. O TCP constrói uma entrega confiável
          em cima disso, usando números de sequência, confirmações (ACKs) e reenvios.
        </p>
        <h3>Duas janelas, dois motivos</h3>
        <p>
          O remetente mantém vários segmentos em trânsito sem esperar cada ACK. A quantidade é a menor entre duas janelas:
        </p>
        <ul>
          <li>
            <strong>Janela do destinatário:</strong> evita afogar quem recebe. É o controle de fluxo.
          </li>
          <li>
            <strong>Janela de congestionamento:</strong> evita afogar a rede. O remetente a estima sozinho, testando.
          </li>
        </ul>
        <h3>Como ele percebe uma perda</h3>
        <ul>
          <li>
            <strong>Três ACKs duplicados:</strong> algo se perdeu, mas os segmentos seguintes chegam. A janela cai pela
            metade.
          </li>
          <li>
            <strong>Timeout:</strong> nada volta. O sinal é mais grave, e a janela recomeça em 1.
          </li>
        </ul>
        <p>
          O simulador segue o TCP Reno, a versão clássica dos livros. Sistemas atuais costumam usar sucessores, como o CUBIC,
          padrão no Linux.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>Abertura em três passos</h3>
        <ol>
          <li>
            <strong>SYN:</strong> o cliente propõe seu número de sequência inicial.
          </li>
          <li>
            <strong>SYN-ACK:</strong> o servidor confirma e propõe o dele.
          </li>
          <li>
            <strong>ACK:</strong> o cliente confirma. Os dados já podem seguir.
          </li>
        </ol>
        <h3>O cabeçalho</h3>
        <p>Cada linha tem 32 bits. Escolha um campo para ver o que ele faz.</p>
        <HeaderDiagram label="Campos do cabeçalho TCP" fields={TCP_FIELDS} initial={2} />
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <p>Um pedido HTTP sobre um socket TCP, em Python:</p>
        <CodeBlock code={pythonExample} />
        <p>
          O laço existe porque o TCP entrega um <strong>fluxo de bytes</strong>, não mensagens. Um <code>recv</code> pode
          trazer só um pedaço da resposta.
        </p>
        <p>
          Sequência, ACKs, reenvios e janelas ficam por conta do sistema operacional. No Linux, o comando{" "}
          <code>ss -ti</code> mostra o <code>cwnd</code> de cada conexão aberta.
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
          <li>Kurose e Ross, 6ª ed.: seções 3.5 a 3.7</li>
          <li>Forouzan, 4ª ed.: capítulos 23 e 24</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc9293">RFC 9293</a>, o TCP
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc5681">RFC 5681</a>, controle de congestionamento
          </li>
        </ul>
      </>
    ),
  },
]
