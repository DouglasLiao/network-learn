import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import HeaderDiagram from "@/components/lesson/HeaderDiagram"
import type { Tab } from "@/components/lesson/Tabs"

import lossExample from "./examples/envio_com_perda.py"
import requestExample from "./examples/pedido_http.py"
import { COMMON_PORTS, PORT_RANGES, SPECS, TCP_AND_UDP, TCP_FIELDS, UDP_FIELDS } from "./facts"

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
        <h3>Nem tudo precisa do TCP</h3>
        <p>
          O UDP faz só o mínimo: entrega ao programa certo, sem conexão nem reenvio. Numa chamada de voz, um pedaço perdido
          há meio segundo já não serve, e esperar por ele atrasaria todo o resto.
        </p>
        <FactTable rows={TCP_AND_UDP} />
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
          Com uma janela de até três segmentos, perder um só já causa timeout: não há como chegarem três ACKs duplicados.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          Ele conta segmentos em vez de bytes, parte de uma janela de 1 segmento e usa um tempo de espera fixo. As mensagens
          de abertura e de encerramento nunca se perdem.
        </p>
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
        <h3>Encerramento</h3>
        <ol>
          <li>
            <strong>FIN:</strong> quem terminou avisa que não vai enviar mais nada.
          </li>
          <li>
            <strong>FIN-ACK:</strong> o outro lado confirma e, se também terminou, avisa junto.
          </li>
          <li>
            <strong>ACK:</strong> a última confirmação.
          </li>
        </ol>
        <p>
          São duas metades independentes. Se o outro lado ainda tiver o que enviar, ele confirma primeiro e manda o FIN
          depois, em quatro mensagens.
        </p>
        <h3>O cabeçalho do TCP</h3>
        <p>Cada linha tem 32 bits. Escolha um campo para ver o que ele faz.</p>
        <HeaderDiagram label="Campos do cabeçalho TCP" fields={TCP_FIELDS} initial={2} />
        <h3>O cabeçalho do UDP</h3>
        <p>São só 8 bytes. O TCP usa pelo menos 20.</p>
        <HeaderDiagram label="Campos do cabeçalho UDP" fields={UDP_FIELDS} initial={1} />
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>Um arquivo com uma perda</h3>
        <p>São seis segmentos, e o segundo some no caminho. As últimas linhas mostram o que cada lado sabe:</p>
        <CodeBlock file="envio_com_perda.py" code={lossExample} />
        <p>
          O destinatário repete o ACK 2, porque ainda espera o segmento 2, e guarda os que vieram depois. Com três
          repetições, o remetente reenvia só o que falta, e o ACK salta para 7.
        </p>
        <h3>Usar o TCP num programa</h3>
        <p>Um pedido HTTP sobre um socket TCP, em Python:</p>
        <CodeBlock file="pedido_http.py" code={requestExample} />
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
        <h3>Faixas de portas</h3>
        <FactTable rows={PORT_RANGES} />
        <h3>Portas comuns</h3>
        <FactTable rows={COMMON_PORTS} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 3.3 (UDP), 3.4 (entrega confiável), 3.5 (TCP), 3.6 e 3.7 (congestionamento)</li>
          <li>Forouzan, 4ª ed.: capítulos 23 e 24</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc9293">RFC 9293</a>, o TCP
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc5681">RFC 5681</a>, controle de congestionamento
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc6928">RFC 6928</a>, a janela inicial de 10 segmentos
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc768">RFC 768</a>, o UDP
          </li>
        </ul>
      </>
    ),
  },
]
